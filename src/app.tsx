import { PropsWithChildren, useEffect } from 'react';
import { LucideTaroProvider } from 'lucide-react-taro';
import '@/app.css';
import { Toaster } from '@/components/ui/toast';
import { Preset } from './presets';
import { cache } from '@/utils/cache';
import { useProfileStore } from '@/stores/profile-store';
import { useSettingsStore } from '@/stores/settings-store';
import { useLevelStore } from '@/stores/level-store';
import { useCheckinStore } from '@/stores/checkin-store';

const App = ({ children }: PropsWithChildren) => {
  useEffect(() => {
    // 启动时一次性清理旧版本缓存 key（v1~v12）
    cache.migrateLegacyKeys();
    // 初始化全局状态
    useProfileStore.getState().loadProfiles();
    useSettingsStore.getState().initSettings();
    useLevelStore.getState().initLevel();
    useCheckinStore.getState().initCheckin();
  }, []);

  useEffect(() => {
    // UI 已统一为浅粉主题，避免历史 dark class 触发组件级深色覆盖。
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('dark')
    }
  }, []);

  return (
    <LucideTaroProvider defaultColor="#000" defaultSize={24}>
      <Preset>{children}</Preset>
      <Toaster />
    </LucideTaroProvider>
  );
};

export default App;
