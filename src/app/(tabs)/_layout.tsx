import { NativeTabs } from 'expo-router/native-tabs';
import { useTranslation } from 'react-i18next';

import { useScheme } from '@/providers/theme-provider';
import { rgb } from '@/theme/tokens';

/**
 * Bottom tabs drawn by the platform itself (UITabBarController on iOS,
 * Material bottom navigation on Android), with SF Symbols / Material icons.
 */
export default function TabsLayout() {
  const { t } = useTranslation();
  const scheme = useScheme();
  return (
    <NativeTabs
      backgroundColor={rgb(scheme, 'surface')}
      tintColor={rgb(scheme, 'primary')}
      indicatorColor={rgb(scheme, 'primary', 0.15)}
      labelStyle={{ color: rgb(scheme, 'muted'), selected: { color: rgb(scheme, 'primary') } }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t('tabs.decks')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'rectangle.stack', selected: 'rectangle.stack.fill' }}
          md="style"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="stats">
        <NativeTabs.Trigger.Label>{t('tabs.stats')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }}
          md="bar_chart"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>{t('tabs.settings')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'gearshape', selected: 'gearshape.fill' }}
          md="settings"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
