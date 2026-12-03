import type { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { useColors } from '@/theme/theme';

import { Icon } from './icon';
import { continuous } from './shape';

type SwipeRowProps = {
  children: ReactNode;
  /** Texto que aparece por trás ao deslizar (ex.: "Tirar", "Excluir"). */
  actionLabel: string;
  onAction: () => void;
};

/**
 * Deslize para a esquerda e solte: a ação acontece na hora (como apagar um e-mail no iPhone).
 * Um arrasto curto volta sem fazer nada. Quem usa mostra o "Desfazer" (showUndo).
 */
export function SwipeRow({ children, actionLabel, onAction }: SwipeRowProps) {
  const colors = useColors();
  const run = () => {
    haptics.firm();
    onAction();
  };
  return (
    <ReanimatedSwipeable
      friction={1.5}
      rightThreshold={60}
      overshootRight
      onSwipeableOpen={run}
      renderRightActions={(progress, _translation, methods) => (
        <RightAction
          progress={progress}
          label={actionLabel}
          color={colors.danger}
          onPress={() => {
            methods.close();
            run();
          }}
        />
      )}
    >
      {children}
    </ReanimatedSwipeable>
  );
}

type RightActionProps = {
  /** 0 com a linha parada; sobe conforme ela é deslizada. */
  progress: SharedValue<number>;
  label: string;
  color: string;
  onPress: () => void;
};

/**
 * O botão fica por trás da linha. O gesture-handler 3 deixou de escondê-lo com a linha
 * parada (o 2.x punha opacidade 0), e as linhas sem fundo deixavam o vermelho à mostra:
 * aqui ele só aparece quando a linha começa a deslizar.
 */
function RightAction({ progress, label, color, onPress }: RightActionProps) {
  const visibility = useAnimatedStyle(() => ({ opacity: progress.value === 0 ? 0 : 1 }));
  return (
    // flexDirection row: o botão estica na altura da linha, como quando era filho direto.
    <Animated.View style={[{ flexDirection: 'row' }, visibility]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        className="ml-2 min-w-24 items-center justify-center gap-1 rounded-xl px-4"
        style={[continuous, { backgroundColor: color }]}
      >
        <Icon name="trash" size={18} color="#FFFFFF" />
        <Text className="text-xs font-semibold" style={{ color: '#FFFFFF' }}>
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
