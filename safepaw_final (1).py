import json
import time
import threading

import requests
import smbus2
import lgpio
import paho.mqtt.client as mqtt
from gpiozero import AngularServo


# ============================================================
# CONFIGURACIÓN
# ============================================================

# Sensor de agua PCF8591
DIRECCION_I2C = 0x48
BUS_I2C = 1
CANAL_AGUA = 0
UMBRAL_AGUA = 20

# Sensor de llama, número BCM
PIN_LLAMA = 17

# Servo, número BCM
PIN_SERVO = 18

# Relé del ventilador, número BCM. Según el montaje NC indicado:
PIN_RELE_VENTILADOR = 23
VENTILADOR_ENCENDIDO = 1
VENTILADOR_APAGADO = 0

# Buzzer activo en GPIO21 (BCM)
PIN_BUZZER = 21
BUZZER_ACTIVO = 1
BUZZER_INACTIVO = 0
INTERVALO_PITIDO_BUZZER = 0.5

ANGULO_SECO = 0
ANGULO_AGUA = 90
ANGULO_LLAMA = 180

# Cambia a False si tu sensor entrega 0 cuando detecta llama.
LLAMA_ACTIVA_EN_ALTO = True

# MQTT. Broker público para pruebas; no usar para datos sensibles.
BROKER = "broker.emqx.io"
PUERTO = 8084
TOPIC_DATOS = "safepaw/euneiz/iot"
TOPIC_ORDENES = "safepaw/euneiz/servo"

INTERVALO_SEGUNDOS = 1
REINTENTO_UBICACION_SEGUNDOS = 60

# La variable de modo y el ángulo manual pueden ser modificados
# por el callback MQTT, que se ejecuta en otro hilo.
SERVO_MODO = "automatico"
SERVO_ANGULO_WEB = 0
VENTILADOR_MODO = "automatico"
VENTILADOR_MANUAL = False
BUZZER_MODO = "automatico"
BUZZER_MANUAL = False
BUZZER_FUEGO_ACTIVO = False
BUZZER_DETENER = threading.Event()
lock_estado = threading.Lock()


# ============================================================
# UBICACIÓN APROXIMADA POR IP
# ============================================================

def obtener_ubicacion_ip():

    try:
        respuesta = requests.get("https://ipapi.co/json/", timeout=5)
        respuesta.raise_for_status()
        datos = respuesta.json()

        latitud = datos.get("latitude")
        longitud = datos.get("longitude")

        if latitud is None or longitud is None:
            print("El servicio de ubicación no devolvió coordenadas.")
            return None

        ubicacion = {
            "latitud": float(latitud),
            "longitud": float(longitud),
            "metodo": "geolocalizacion_ip"
        }
        print(
            "Ubicación IP aproximada:",
            ubicacion["latitud"],
            ubicacion["longitud"]
        )
        return ubicacion

    except (requests.RequestException, ValueError, TypeError) as error:
        print(f"No se pudo obtener la ubicación por IP: {error}")
        return None


# ============================================================
# SENSOR DE AGUA: PCF8591
# ============================================================

bus = smbus2.SMBus(BUS_I2C)


def leer_sensor_agua(canal=CANAL_AGUA):
    bus.write_byte(DIRECCION_I2C, canal)
    bus.read_byte(DIRECCION_I2C)  # primera lectura: descarta conversión anterior
    return bus.read_byte(DIRECCION_I2C)


def clasificar_agua(valor):
    if valor < 20:
        return "Seco"
    elif valor < 100:
        return "Poca humedad / gotas"
    return "Bastante agua"


# ============================================================
# SERVOMOTOR: GPIO18
# ============================================================

servo = AngularServo(
    PIN_SERVO,
    min_angle=0,
    max_angle=180,
    initial_angle=0
)


def controlar_servo_automatico(valor_agua, llama_detectada):
    if llama_detectada:
        servo.angle = ANGULO_LLAMA
        return ANGULO_LLAMA

    if valor_agua >= UMBRAL_AGUA:
        servo.angle = ANGULO_AGUA
        return ANGULO_AGUA

    servo.angle = ANGULO_SECO
    return ANGULO_SECO


# ============================================================
# SENSOR DIGITAL DE LLAMA: GPIO17
# ============================================================

gpio_handle = lgpio.gpiochip_open(0)
lgpio.gpio_claim_input(gpio_handle, PIN_LLAMA)
lgpio.gpio_claim_output(gpio_handle, PIN_RELE_VENTILADOR, VENTILADOR_APAGADO)
lgpio.gpio_claim_output(gpio_handle, PIN_BUZZER, BUZZER_INACTIVO)


def leer_sensor_llama():
    return lgpio.gpio_read(gpio_handle, PIN_LLAMA)


def detectar_llama(valor_digital):
    if LLAMA_ACTIVA_EN_ALTO:
        return valor_digital == 1
    return valor_digital == 0


# ============================================================
# BUZZER: pitidos sin bloquear la lectura de sensores
# ============================================================

def tarea_buzzer():
    estado_salida = BUZZER_INACTIVO
    siguiente_cambio = time.monotonic()
    try:
        while not BUZZER_DETENER.is_set():
            with lock_estado:
                modo = BUZZER_MODO
                manual = BUZZER_MANUAL
                fuego = BUZZER_FUEGO_ACTIVO

            activo = manual if modo == "manual" else fuego
            ahora = time.monotonic()
            if not activo:
                estado_salida = BUZZER_INACTIVO
                lgpio.gpio_write(gpio_handle, PIN_BUZZER, estado_salida)
                siguiente_cambio = ahora + INTERVALO_PITIDO_BUZZER
            elif ahora >= siguiente_cambio:
                estado_salida = (BUZZER_INACTIVO if estado_salida == BUZZER_ACTIVO
                                 else BUZZER_ACTIVO)
                lgpio.gpio_write(gpio_handle, PIN_BUZZER, estado_salida)
                siguiente_cambio = ahora + INTERVALO_PITIDO_BUZZER

            BUZZER_DETENER.wait(0.05)
    finally:
        try:
            lgpio.gpio_write(gpio_handle, PIN_BUZZER, BUZZER_INACTIVO)
        except Exception:
            pass


# ============================================================
# MQTT
# ============================================================

client = mqtt.Client(transport="websockets")
client.tls_set()


def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print(">>> CONECTADO A MQTT")
        client.subscribe(TOPIC_ORDENES)
        print(f">>> Escuchando órdenes en {TOPIC_ORDENES}")
    else:
        print("Error de conexión MQTT:", rc)


def on_message(client, userdata, msg):
    global SERVO_MODO, SERVO_ANGULO_WEB, VENTILADOR_MODO, VENTILADOR_MANUAL
    global BUZZER_MODO, BUZZER_MANUAL

    try:
        orden = json.loads(msg.payload.decode("utf-8"))

        accion = orden.get("accion")

        # Órdenes del ventilador desde la web por el mismo topic MQTT.
        if accion == "ventilador":
            modo_ventilador = orden.get("modo")
            estado = orden.get("estado")

            if modo_ventilador == "automatico":
                with lock_estado:
                    VENTILADOR_MODO = "automatico"
                print(">>> Ventilador en modo automático")
            elif modo_ventilador == "manual" and estado in ("encender", "apagar", "on", "off"):
                with lock_estado:
                    VENTILADOR_MODO = "manual"
                    VENTILADOR_MANUAL = estado in ("encender", "on")
                print(">>> Ventilador manual:", "ENCENDIDO" if VENTILADOR_MANUAL else "APAGADO")
            else:
                print("Orden del ventilador no válida. Usa modo automatico o manual con estado encender/apagar.")
            return

        # Órdenes del buzzer desde la web por MQTT.
        if accion == "buzzer":
            modo_buzzer = orden.get("modo")
            estado = orden.get("estado")

            if modo_buzzer == "automatico":
                with lock_estado:
                    BUZZER_MODO = "automatico"
                print(">>> Buzzer en modo automático (pitidos si detecta fuego)")
            elif modo_buzzer == "manual" and estado in ("encender", "apagar", "on", "off"):
                with lock_estado:
                    BUZZER_MODO = "manual"
                    BUZZER_MANUAL = estado in ("encender", "on")
                print(">>> Buzzer manual:", "ENCENDIDO" if BUZZER_MANUAL else "APAGADO")
            else:
                print("Orden del buzzer no válida. Usa modo automatico o manual con estado encender/apagar.")
            return

        if accion != "servo":
            return

        modo = orden.get("modo")

        if modo == "automatico":
            with lock_estado:
                SERVO_MODO = "automatico"
            print(">>> Servo en modo automático")

        elif modo == "manual":
            grados = orden.get("grados")

            # Se permiten únicamente estas posiciones predefinidas.
            if (
                isinstance(grados, (int, float))
                and not isinstance(grados, bool)
                and grados in (0, 90, 180)
            ):
                with lock_estado:
                    SERVO_ANGULO_WEB = int(grados)
                    SERVO_MODO = "manual"
                print(f">>> Orden web: servo a {int(grados)} grados")
            else:
                print("Orden rechazada: grados válidos: 0, 90 o 180")
        else:
            print("Orden ignorada: modo no reconocido")

    except (ValueError, TypeError, UnicodeDecodeError) as error:
        print("Mensaje MQTT no válido:", error)


client.on_connect = on_connect
client.on_message = on_message
client.reconnect_delay_set(min_delay=1, max_delay=30)


# ============================================================
# PROGRAMA PRINCIPAL
# ============================================================

ubicacion = None
ultimo_intento_ubicacion = 0
gpio_abierto = True
bus_abierto = True
servo_abierto = True
mqtt_iniciado = False
buzzer_thread = None

try:
    print(">>> Obteniendo ubicación aproximada por IP...")
    ubicacion = obtener_ubicacion_ip()
    ultimo_intento_ubicacion = time.time()

    print(">>> Conectando a MQTT...")
    client.connect(BROKER, PUERTO, keepalive=60)
    client.loop_start()
    mqtt_iniciado = True

    limite = time.time() + 15
    while not client.is_connected() and time.time() < limite:
        time.sleep(0.2)

    if not client.is_connected():
        raise TimeoutError("No se pudo conectar a MQTT en 15 segundos")

    buzzer_thread = threading.Thread(target=tarea_buzzer, daemon=True)
    buzzer_thread.start()

    print(">>> SafePaw activo: agua + llama + servo + ventilador + buzzer + ubicación IP")
    print(">>> Pulsa Ctrl+C para detener el programa")

    while True:
        # Si falló la ubicación al arrancar, vuelve a intentarlo cada 60 s.
        if ubicacion is None and (
            time.time() - ultimo_intento_ubicacion
            >= REINTENTO_UBICACION_SEGUNDOS
        ):
            ubicacion = obtener_ubicacion_ip()
            ultimo_intento_ubicacion = time.time()

        # Leer ambos sensores
        valor_agua = leer_sensor_agua(CANAL_AGUA)
        estado_agua = clasificar_agua(valor_agua)

        valor_llama = leer_sensor_llama()
        llama_detectada = detectar_llama(valor_llama)
        estado_llama = "LLAMA_DETECTADA" if llama_detectada else "SIN_SENAL"

        # Obtener los modos manuales de forma segura.
        with lock_estado:
            BUZZER_FUEGO_ACTIVO = llama_detectada
            modo_actual = SERVO_MODO
            angulo_manual = SERVO_ANGULO_WEB
            modo_ventilador_actual = VENTILADOR_MODO
            ventilador_manual_actual = VENTILADOR_MANUAL

        # En manual, los sensores NO cambian el servo.
        if modo_actual == "manual":
            servo.angle = angulo_manual
            grados_servo = angulo_manual
        else:
            grados_servo = controlar_servo_automatico(
                valor_agua,
                llama_detectada
            )

        print("----------------------------------------")
        print(f"Agua: {valor_agua} - {estado_agua}")
        print(f"Llama: {estado_llama} (valor digital: {valor_llama})")
        print(f"Servo: {grados_servo} grados ({modo_actual})")

        # Automático: ventilador ON si hay llama O el nivel de agua supera
        if modo_ventilador_actual == "manual":
            ventilador_encendido = ventilador_manual_actual
        else:
            ventilador_encendido = llama_detectada or valor_agua >= UMBRAL_AGUA

        salida_rele = (VENTILADOR_ENCENDIDO if ventilador_encendido
                       else VENTILADOR_APAGADO)
        lgpio.gpio_write(gpio_handle, PIN_RELE_VENTILADOR, salida_rele)
        estado_ventilador = "ENCENDIDO" if ventilador_encendido else "APAGADO"
        print(f"Ventilador: {estado_ventilador} ({modo_ventilador_actual})")
        with lock_estado:
            modo_buzzer_actual = BUZZER_MODO
            buzzer_manual_actual = BUZZER_MANUAL
        buzzer_activado = buzzer_manual_actual if modo_buzzer_actual == "manual" else llama_detectada
        estado_buzzer = "PITANDO" if buzzer_activado else "APAGADO"
        print(f"Buzzer: {estado_buzzer} ({modo_buzzer_actual})")
        print(f"Ubicación IP: {ubicacion}")

        # Mantiene la estructura de sensores y servo para la web existente.
        datos = {
            "sensor_agua": {
                "valor_analogico": valor_agua,
                "estado": estado_agua
            },
            "servomotor": {
                "grados": grados_servo,
                "modo": modo_actual
            },
            "buzzer": {
                "activado": buzzer_activado,
                "estado": estado_buzzer,
                "modo": modo_buzzer_actual
            },
            "ventilador": {
                "encendido": ventilador_encendido,
                "estado": estado_ventilador,
                "modo": modo_ventilador_actual
            },
            "sensor_llama": {
                "valor_digital": valor_llama,
                "llama_detectada": llama_detectada,
                "estado": estado_llama
            },
            "ubicacion": ubicacion,
            "timestamp": time.time()
        }

        mensaje = json.dumps(datos, ensure_ascii=False)
        resultado = client.publish(TOPIC_DATOS, mensaje, qos=0)

        if resultado.rc == mqtt.MQTT_ERR_SUCCESS:
            print("MQTT enviado correctamente")
        else:
            print("Error al publicar MQTT:", resultado.rc)

        time.sleep(INTERVALO_SEGUNDOS)

except KeyboardInterrupt:
    print("\n>>> SafePaw detenido por el usuario")

except Exception as error:
    print("Error en SafePaw:", error)

finally:
    BUZZER_DETENER.set()
    if buzzer_thread is not None and buzzer_thread.is_alive():
        buzzer_thread.join(timeout=1)

    if mqtt_iniciado:
        try:
            client.loop_stop()
            client.disconnect()
        except Exception:
            pass

    try:
        if servo_abierto:
            servo.close()
    except Exception:
        pass

    try:
        if gpio_abierto:
            # Dejar el relé en el nivel que apaga el ventilador antes de salir.
            lgpio.gpio_write(gpio_handle, PIN_RELE_VENTILADOR, VENTILADOR_APAGADO)
            lgpio.gpio_write(gpio_handle, PIN_BUZZER, BUZZER_INACTIVO)
            lgpio.gpiochip_close(gpio_handle)
    except Exception:
        pass

    try:
        if bus_abierto:
            bus.close()
    except Exception:
        pass

    print(">>> Recursos cerrados")
