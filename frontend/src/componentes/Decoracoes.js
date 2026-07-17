import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { Cores } from '../estilos/tema';

const TRACO = 17;

// Bolinha branca nas pontas das curvas
function Ponto({ cx, cy, cor }) {
  return <Circle cx={cx} cy={cy} r={7} fill="white" stroke={cor} strokeWidth={2.5} />;
}

export function CurvaAzul({ tamanho = 200 }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 220 220">
      <Path
        d="M218,8 C192,22 168,56 156,88 C143,122 162,148 146,176 C133,198 108,207 82,218"
        stroke={Cores.azul} strokeWidth={TRACO} strokeLinecap="round" fill="none"
      />
      <Ponto cx={156} cy={88} cor={Cores.azul} />
      <Ponto cx={146} cy={176} cor={Cores.azul} />
    </Svg>
  );
}

export function CurvaAmarela({ tamanho = 200 }) {
  return (
    <Svg width={tamanho} height={tamanho * 0.85} viewBox="0 0 240 195">
      <Path
        d="M8,190 C28,158 18,108 52,80 C88,50 138,65 174,38 C200,18 215,5 236,5"
        stroke={Cores.amarelo} strokeWidth={TRACO} strokeLinecap="round" fill="none"
      />
      <Ponto cx={52} cy={80} cor={Cores.amarelo} />
      <Ponto cx={174} cy={38} cor={Cores.amarelo} />
    </Svg>
  );
}

export function CurvaCoral({ tamanho = 200 }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 220 220">
      <Path
        d="M8,8 C38,22 68,52 62,88 C55,125 24,144 32,172 C40,196 72,210 92,218"
        stroke={Cores.coral} strokeWidth={TRACO} strokeLinecap="round" fill="none"
      />
      <Ponto cx={62} cy={88} cor={Cores.coral} />
      <Ponto cx={32} cy={172} cor={Cores.coral} />
    </Svg>
  );
}

export function CurvaVerde({ tamanho = 200 }) {
  return (
    <Svg width={tamanho} height={tamanho * 0.85} viewBox="0 0 240 195">
      <Path
        d="M235,190 C210,160 182,135 178,102 C173,67 200,46 194,18 C190,4 174,0 158,0"
        stroke={Cores.verde} strokeWidth={TRACO} strokeLinecap="round" fill="none"
      />
      <Ponto cx={178} cy={102} cor={Cores.verde} />
      <Ponto cx={194} cy={18} cor={Cores.verde} />
    </Svg>
  );
}

/**
 * Renderiza as 4 curvas decorativas nos cantos da tela (login/cadastro).
 */
export default function Decoracoes({ tamanho = 200 }) {
  return (
    <>
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0, zIndex: 0 }}>
        <CurvaAzul tamanho={tamanho} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
        <CurvaAmarela tamanho={tamanho} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: 0, zIndex: 0 }}>
        <CurvaCoral tamanho={tamanho} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0 }}>
        <CurvaVerde tamanho={tamanho} />
      </View>
    </>
  );
}
