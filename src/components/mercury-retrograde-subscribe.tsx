// @ts-nocheck
/* eslint-disable */
import { useState, useEffect } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react-taro';
import { Network } from '@/network';

// 微信小程序订阅消息模板ID
// 需要在微信小程序后台申请后替换为真实ID
const MERCURY_RETROGRADE_TEMPLATE_ID = '请替换为真实的模板ID';

interface MercuryRetrogradeSubscribeProps {
  className?: string;
}

export default function MercuryRetrogradeSubscribe({ className }: MercuryRetrogradeSubscribeProps) {
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showButton, setShowButton] = useState(false);

  // 检查是否应该显示订阅按钮
  useEffect(() => {
    checkShouldShowButton();
    checkSubscriptionStatus();
  }, []);

  // 检查是否应该显示订阅按钮（水逆前3天到当天）
  const checkShouldShowButton = async () => {
    try {
      const res = await Network.request({
        url: '/api/mercury-retrograde/check-reminder'
      });
      
      if (res.data?.data?.shouldSend) {
        setShowButton(true);
      }
    } catch (error) {
      console.error('检查提醒状态失败:', error);
    }
  };

  // 检查用户是否已订阅
  const checkSubscriptionStatus = async () => {
    try {
      // 获取用户openid（这里用模拟的，实际项目中需要从登录接口获取）
      const openid = 'mock_openid_' + Date.now();
      
      const res = await Network.request({
        url: '/api/mercury-retrograde/subscription-status',
        data: { openid }
      });
      
      if (res.data?.data?.subscribed) {
        setSubscribed(true);
      }
    } catch (error) {
      console.error('检查订阅状态失败:', error);
    }
  };

  // 请求订阅授权
  const handleSubscribe = async () => {
    // 只在微信小程序环境中使用
    if (Taro.getEnv() !== Taro.ENV_TYPE.WEAPP) {
      Taro.showToast({
        title: '订阅消息仅在微信小程序中可用',
        icon: 'none'
      });
      return;
    }

    setLoading(true);
    
    try {
      // 请求订阅消息授权
      const res = await (Taro as any).requestSubscribeMessage({
        tmplIds: [MERCURY_RETROGRADE_TEMPLATE_ID]
      });

      // 检查用户是否同意订阅
      if (res[MERCURY_RETROGRADE_TEMPLATE_ID] === 'accept') {
        // 保存订阅记录到后端
        const openid = 'mock_openid_' + Date.now(); // 实际项目中需要从登录接口获取
        
        await Network.request({
          url: '/api/mercury-retrograde/subscribe',
          method: 'POST',
          data: {
            openid,
            templateId: MERCURY_RETROGRADE_TEMPLATE_ID
          }
        });

        setSubscribed(true);
        Taro.showToast({
          title: '订阅成功！',
          icon: 'success'
        });
      } else {
        Taro.showToast({
          title: '已取消订阅',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('订阅失败:', error);
      Taro.showToast({
        title: '订阅失败，请重试',
        icon: 'none'
      });
    } finally {
      setLoading(false);
    }
  };

  // 如果不应该显示按钮，或者已经订阅了，就不显示
  if (!showButton || subscribed) {
    return null;
  }

  return (
    <View className={className}>
      <View className="bg-white rounded-2xl p-4 mx-4 mb-4 shadow-lg">
        <View className="flex flex-row items-center gap-3 mb-3">
          <Bell size={20} color="#ec4899" />
          <Text className="block text-lg font-semibold text-pink-800">水逆提醒</Text>
        </View>
        <Text className="block text-sm text-gray-600 mb-4">
          订阅后，水逆开始前3天和当天会收到提醒哦~
        </Text>
        <Button
          className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white"
          onClick={handleSubscribe}
          disabled={loading}
        >
          <Text className="font-medium">
            {loading ? '处理中...' : '立即订阅'}
          </Text>
        </Button>
      </View>
    </View>
  );
}