import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Cores, sombra, corPorPapel } from '../estilos/tema';
import { useAutenticacao } from '../contextos/ContextoAutenticacao';
import LayoutApp from '../componentes/LayoutApp';
import Avatar from '../componentes/Avatar';
import Botao from '../componentes/Botao';
import PopupConfirmacao from '../componentes/PopupConfirmacao';

const ROTULO_PAPEL = {
  professor: 'Professor(a)',
  coordenacao: 'Coordenação',
  admin: 'Administração',
};
const COR_BADGE_PAPEL = {
  professor: Cores.azul,
  coordenacao: Cores.amarelo,
  admin: Cores.laranja,
};

/**
 * Tela de perfil do usuário logado (professor, coordenação ou administração).
 */
export default function TelaPerfil() {
  const router = useRouter();
  const { usuario, sair, obterIniciais } = useAutenticacao();
  const [popupSair, setPopupSair] = useState(false);

  const papel = usuario?.papel || 'professor';
  const ehProfessor = papel === 'professor';

  return (
    <LayoutApp titulo="Meu Perfil" subtitulo="Informações da sua conta no Easy Class">
      <View style={e.cartao}>
        <Avatar iniciais={obterIniciais()} tamanho={88} cor={corPorPapel(papel)} />
        <Text style={e.nome}>{usuario?.nome}</Text>
        <View style={[e.papel, { backgroundColor: COR_BADGE_PAPEL[papel] }]}>
          <Text style={e.papelTexto}>{ROTULO_PAPEL[papel]}</Text>
        </View>

        <View style={e.lista}>
          <ItemPerfil icone="mail-outline" rotulo="E-mail" valor={usuario?.email} />
          <ItemPerfil icone="person-outline" rotulo="Usuário" valor={usuario?.usuario} />
          {ehProfessor && usuario?.disciplina ? (
            <ItemPerfil icone="book-outline" rotulo="Disciplina" valor={usuario.disciplina} />
          ) : null}
        </View>

        {ehProfessor ? (
          <Botao
            titulo="Configurações"
            icone="settings-outline"
            aoPressionar={() => router.navigate('/professor/configuracoes')}
            style={{ marginTop: 16, alignSelf: 'stretch' }}
          />
        ) : null}

        <Botao
          titulo="Sair da conta"
          variante="perigo"
          icone="log-out-outline"
          aoPressionar={() => setPopupSair(true)}
          style={{ marginTop: 10, alignSelf: 'stretch' }}
        />
      </View>

      <PopupConfirmacao
        visivel={popupSair}
        mensagem="Quer mesmo sair?"
        aoConfirmar={async () => { setPopupSair(false); await sair(); }}
        aoCancelar={() => setPopupSair(false)}
      />
    </LayoutApp>
  );
}

function ItemPerfil({ icone, rotulo, valor }) {
  return (
    <View style={e.item}>
      <Ionicons name={icone} size={20} color={Cores.primaria} />
      <View style={{ flex: 1 }}>
        <Text style={e.itemRotulo}>{rotulo}</Text>
        <Text style={e.itemValor}>{valor || '—'}</Text>
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  cartao: {
    backgroundColor: Cores.fundo, borderRadius: 16, padding: 26, alignItems: 'center',
    borderWidth: 1, borderColor: Cores.bordaSuave, maxWidth: 480, alignSelf: 'center', width: '100%',
    ...sombra(2),
  },
  nome: { fontSize: 22, fontWeight: '900', color: Cores.texto, marginTop: 14 },
  papel: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 999, marginTop: 8 },
  papelTexto: { fontSize: 12, fontWeight: '700', color: Cores.texto, textTransform: 'uppercase', letterSpacing: 0.5 },
  lista: { width: '100%', marginTop: 18, gap: 10 },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Cores.fundoCartao, padding: 14, borderRadius: 10,
  },
  itemRotulo: { fontSize: 11, color: Cores.textoClaro, fontWeight: '700', textTransform: 'uppercase' },
  itemValor: { fontSize: 14, color: Cores.texto, fontWeight: '600', marginTop: 1 },
});
