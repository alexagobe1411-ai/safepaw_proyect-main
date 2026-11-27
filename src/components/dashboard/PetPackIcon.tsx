import type { ImgHTMLAttributes } from 'react';

export const ICON_PACKS = [
  { id: 'dalmatian', title: 'Dálmata' },
  { id: 'poodle', title: 'Caniche gris' },
  { id: 'chihuahua', title: 'Chihuahua' },
  { id: 'shiba-inu', title: 'Shiba Inu' },
  { id: 'doberman', title: 'Dóberman' },
  { id: 'mastiff', title: 'Dogo' },
  { id: 'husky', title: 'Husky' },
  { id: 'corgi', title: 'Corgi' },
  { id: 'french-bulldog', title: 'Bulldog francés' },
  { id: 'pug', title: 'Pug' },
  { id: 'border-collie', title: 'Border Collie' },
  { id: 'beagle', title: 'Beagle' },
  { id: 'bernese', title: 'Boyero de Berna' },
  { id: 'golden-retriever', title: 'Golden Retriever' },
  { id: 'boxer', title: 'Bóxer' },
  { id: 'great-dane', title: 'Gran danés' },
  { id: 'chow-chow', title: 'Chow Chow' },
  { id: 'yorkshire-terrier', title: 'Yorkshire Terrier' },
  { id: 'bichon-frise', title: 'Bichón Frisé' },
  { id: 'rottweiler', title: 'Rottweiler' },
  { id: 'jack-russell', title: 'Jack Russell' },
  { id: 'labrador', title: 'Labrador' },
] as const;

export type IconPack = (typeof ICON_PACKS)[number]['id'];

export default function PetPackIcon({ pack, ...props }: ImgHTMLAttributes<HTMLImageElement> & { pack: IconPack }) {
  return <img src={`/dog-breeds/${pack}.png`} alt="" aria-hidden="true" {...props} />;
}
