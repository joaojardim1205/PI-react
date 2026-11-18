import React from 'react';
import {
  View, Text, Image, StyleSheet, useWindowDimensions,
} from 'react-native';
import { Cores, Espaco, Raio, sombra } from '../estilos/tema';

// Ilustrações por perfil (desenhos-fonte em assets/svg/).
const ILUSTRACOES = {
  professor: require('../../assets/imagens/professor.png'),
  coordenacao: require('../../assets/imagens/coordenacao.png'),
  admin: require('../../assets/imagens/admin.png'),
};

/**
 * Faixa colorida no topo dos painéis: saudação, resumo do dia e a ilustração do perfil.
 * papel: 'professor' | 'coordenacao' | 'admin' (escolhe a ilustração); cor: cor do perfil.
 */
export default function BannerPainel({ titulo, mensagem, papel, cor }) {
  // Em celulares pequenos a ilustração encolhe para sobrar espaço para o texto.
  const estreito = useWindowDimensions().width < 360;
  return (
    <View style={[e.banner, { backgroundColor: cor }]}>
      <View style={[e.bolha, e.bolhaGrande]} />
      <View style={[e.bolha, e.bolhaPequena]} />
      <View style={e.textos}>
        <Text style={[e.titulo, estreito && e.tituloPequeno]} numberOfLines={2} accessibilityRole="header">{titulo}</Text>
        {mensagem ? <Text style={e.mensagem} numberOfLines={3}>{mensagem}</Text> : null}
      </View>
      <Image source={ILUSTRACOES[papel] || ILUSTRACOES.professor} style={estreito ? e.ilustracaoPequena : e.ilustracao} resizeMode="contain" accessible={false} />
    </View>
  );
}

const e = StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: Espaco.sm,
    borderRadius: Raio.xl, paddingVertical: Espaco.lg, paddingLeft: Espaco.lg, paddingRight: Espaco.sm,
    overflow: 'hidden', ...sombra(3),
  },
  bolha: { position: 'absolute', borderRadius: Raio.total, backgroundColor: 'rgba(255,255,255,0.12)' },
  bolhaGrande: { width: 180, height: 180, right: -40, top: -70 },
  bolhaPequena: { width: 90, height: 90, left: -30, bottom: -45 },
  textos: { flex: 1 },
  titulo: { fontSize: 22, fontWeight: '900', color: Cores.branco, letterSpacing: -0.3 },
  mensagem: { fontSize: 14, fontWeight: '600', color: Cores.branco, marginTop: 6, lineHeight: 19 },
  tituloPequeno: { fontSize: 19 },
  ilustracao: { width: 124, height: 93 },
  ilustracaoPequena: { width: 84, height: 63 },
});
