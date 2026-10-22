import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAtomValue, useSetAtom } from 'jotai';
import { user } from '@api';
import { userAtom } from '@/utils/store';

export default function useCurrentUser() {
  const router = useRouter();
  const userInfo = useAtomValue(userAtom);
  const setUserInfo = useSetAtom(userAtom);
  const [loading, setLoading] = useState(!userInfo);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await user.getUserInfo();
      if (response.code === 0) {
        setUserInfo(response.data);
      } else if (response.code === 101) {
        const next = encodeURIComponent(router.asPath);
        await router.replace(`/auth?next=${next}`);
      } else {
        setError(response.msg || '用户资料加载失败');
      }
    } catch {
      setError('网络连接失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [router, setUserInfo]);

  useEffect(() => {
    if (!userInfo) reload();
    else setLoading(false);
  }, [reload, userInfo]);

  return { userInfo, loading, error, reload };
}
