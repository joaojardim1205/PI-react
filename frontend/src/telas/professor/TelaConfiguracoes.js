import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Cores, sombra } from '../../estilos/tema';
import { useAutenticacao } from '../../contextos/ContextoAutenticacao';
import { useDados } from '../../contextos/ContextoDados';
import LayoutApp from '../../componentes/LayoutApp';
import EntradaAnimada from '../../componentes/EntradaAnimada';
import PressavelAnimado from '../../componentes/PressavelAnimado';
import PopupConfirmacao from '../../componentes/PopupConfirmacao';

const CHAVE_PREFERENCIAS = 'easyclass:preferencias';
const PREFERENCIAS_PADRAO = { notificacoes: true, obsAuto: true, confirmarSaida: true };

/**
 * Página de Configurações do Professor.
 * Preferências do app (persistidas no dispositivo via AsyncStorage) +
 * atalhos para gerenciar tipos de avaliação e menções, além de
 * informações da conta.
 */
export default function TelaConfiguracoes() {
  const router = useRouter();
  const { usuario, sair } = useAutenticacao();
  const { tiposAvaliacao, mencoes } = useDados();

  const [preferencias, setPreferencias] = useState(PREFERENCIAS_PADRAO);
  const [popupSair, setPopupSair] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const salvas = await AsyncStorage.getItem(CHAVE_PREFERENCIAS);
        if (salvas) setPreferencias({ ...PREFERENCIAS_PADRAO, ...JSON.parse(salvas) });
      } catch (_) { /* mantém os padrões se não conseguir ler */ }
    })();
  }, []);

  const atualizarPreferencia = useCallback((chave) => (valor) => {
    setPreferencias((atuais) => {
      const novas = { ...atuais, [chave]: valor };
      AsyncStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(novas)).catch(() => {});
      return novas;
    });
  }, []);

  const atalhos = [
    {
      icone: 'options-outline', cor: Cores.roxo,
      titulo: 'Tipos de avaliação', sub: `${tiposAvaliacao.length} tipos configurados`,
      acao: () => router.navigate('/professor/tipos-avaliacao'),
    },
    {
      icone: 'ribbon-outline', cor: Cores.verde,
      titulo: 'Escala de menções', sub: `${mencoes.length} menções (${mencoes.map(m => m.codigo).join(', ')})`,
      acao: () => router.navigate('/professor/tipos-avaliacao'),
    },
    {
      icone: 'person-outline', cor: Cores.azul,
      titulo: 'Meu perfil', sub: 'Ver dados da conta',
      acao: () => router.navigate('/perfil'),
    },
  ];

  return (
    <LayoutApp titulo="Configurações" subtitulo="Personalize a sua experiência no Easy Class.">
      {/* Preferências */}
      <Text style={e.secao}>Preferências</Text>
      <View style={e.cartao}>
        <ItemSwitch icone="notifications-outline" titulo="Notificações" sub="Lembretes de correção" valor={preferencias.notificacoes} aoMudar={atualizarPreferencia('notificacoes')} />
        <View style={e.divisor} />
        <ItemSwitch icone="sparkles-outline" titulo="Observação automática" sub="Gerar texto humanizado ao abrir resultado" valor={preferencias.obsAuto} aoMudar={atualizarPreferencia('obsAuto')} />
        <View style={e.divisor} />
        <ItemSwitch icone="shield-checkmark-outline" titulo="Confirmar ao sair sem salvar" sub="Evita perder alterações" valor={preferencias.confirmarSaida} aoMudar={atualizarPreferencia('confirmarSaida')} />
      </View>

      {/* Atalhos */}
      <Text style={[e.secao, { marginTop: 24 }]}>Avaliação</Text>
      <View style={{ gap: 10 }}>
        {atalhos.map((a, i) => (
          <EntradaAnimada key={a.titulo} indice={i}>
            <PressavelAnimado style={e.atalho} onPress={a.acao} escala={0.98}>
              <View style={[e.atalhoIcone, { backgroundColor: a.cor + '22' }]}>
                <Ionicons name={a.icone} size={20} color={a.cor} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={e.atalhoTitulo}>{a.titulo}</Text>
                <Text style={e.atalhoSub}>{a.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Cores.textoClaro} />
            </PressavelAnimado>
          </EntradaAnimada>
        ))}
      </View>

      {/* Conta */}
      <Text style={[e.secao, { marginTop: 24 }]}>Conta</Text>
      <TouchableOpacity style={e.sair} onPress={() => setPopupSair(true)} activeOpacity={0.8}>
        <Ionicons name="log-out-outline" size={20} color={Cores.perigo} />
        <Text style={e.sairTexto}>Sair da conta</Text>
      </TouchableOpacity>

      <Text style={e.versao}>Easy Class · versão 1.0.0</Text>

      <PopupConfirmacao
        visivel={popupSair}
        mensagem="Quer mesmo sair?"
        aoConfirmar={async () => { setPopupSair(false); await sair(); }}
        aoCancelar={() => setPopupSair(false)}
      />
    </LayoutApp>
  );
}

function ItemSwitch({ icone, titulo, sub, valor, aoMudar }) {
  return (
    <View style={e.item}>
      <View style={[e.itemIcone, { backgroundColor: Cores.fundoCartao }]}>
        <Ionicons name={icone} size={18} color={Cores.primaria} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={e.itemTitulo}>{titulo}</Text>
        <Text style={e.itemSub}>{sub}</Text>
      </View>
      <Switch
        value={valor}
        onValueChange={aoMudar}
        trackColor={{ false: Cores.bordaSuave, true: Cores.primaria }}
        thumbColor={Cores.branco}
      />
    </View>
  );
}

const e = StyleSheet.create({
  secao: { fontSize: 15, fontWeight: '800', color: Cores.primaria, marginBottom: 12 },
  cartao: {
    backgroundColor: Cores.fundo, borderRadius: 16, padding: 6,
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(2),
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  itemIcone: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  itemTitulo: { fontSize: 14, fontWeight: '700', color: Cores.texto },
  itemSub: { fontSize: 12, color: Cores.textoClaro, marginTop: 1 },
  divisor: { height: 1, backgroundColor: Cores.bordaSuave, marginHorizontal: 12 },
  atalho: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Cores.fundo, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: Cores.bordaSuave, ...sombra(2),
  },
  atalhoIcone: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  atalhoTitulo: { fontSize: 14, fontWeight: '700', color: Cores.texto },
  atalhoSub: { fontSize: 12, color: Cores.textoClaro, marginTop: 1 },
  sair: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Cores.fundo, borderRadius: 14, padding: 15,
    borderWidth: 2, borderColor: Cores.perigo,
  },
  sairTexto: { fontSize: 14, fontWeight: '700', color: Cores.perigo },
  versao: { textAlign: 'center', color: Cores.textoClaro, fontSize: 12, marginTop: 20 },
});
