import React from 'react';
import { Image } from 'react-native';

// Desenho-fonte em assets/svg/logo.svg (regere o PNG com rsvg-convert ao alterar).
const LOGO = require('../../assets/imagens/logo.png');

// Logo do Easy Class (livro aberto com o "certo").
export default function Logo({ tamanho = 40, style }) {
  return (
    <Image
      source={LOGO}
      style={[{ width: tamanho, height: tamanho }, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Easy Class"
    />
  );
}
