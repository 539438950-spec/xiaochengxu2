/* eslint-disable no-restricted-syntax */
import { useState, useEffect } from 'react'
import { View, Text } from '@tarojs/components'
import { astrology } from '@/utils/astrology'
import Starfield from '@/components/starfield'
import './index.css'

const CATEGORIES = [
  { label: '全部', value: 'all' },
  { label: '基础', value: 'basic' },
  { label: '进阶', value: 'advanced' },
  { label: '行星', value: 'planet' },
  { label: '宫位', value: 'house' },
]

export default function Learn() {
  const [category, setCategory] = useState('all')
  const [articles, setArticles] = useState<any[]>([])
  const [expandedArticle, setExpandedArticle] = useState<number | null>(null)

  useEffect(() => {
    loadArticles()
  }, [category])

  const loadArticles = () => {
    const all = astrology.getLearnArticles()
    if (category === 'all') {
      setArticles(all)
    } else {
      setArticles(all.filter((a: any) => a.category === category))
    }
  }

  const switchCategory = (c: string) => {
    setCategory(c)
    setExpandedArticle(null)
  }

  const showArticle = (idx: number) => {
    setExpandedArticle(expandedArticle === idx ? null : idx)
  }

  return (
    <View className="learn-page">
      <Starfield />
      <View className="page-header">
        <Text className="page-header__title">星座知识</Text>
        <Text className="page-header__subtitle">探索天文学与占星学的奥秘</Text>
      </View>

      <View className="category-tabs">
        {CATEGORIES.map(c => (
          <View
            key={c.value}
            className={`category-tab${category === c.value ? ' is-active' : ''}`}
            onClick={() => switchCategory(c.value)}
          >
            <Text>{c.label}</Text>
          </View>
        ))}
      </View>

      <View className="content-scroll">
        <View className="articles-list">
          {articles.map((article, idx) => (
            <View key={article.id || idx} className="article-card" onClick={() => showArticle(idx)}>
              <View className="article-card__header">
                <Text className="article-card__icon">{article.icon}</Text>
                <Text className="article-card__title">{article.title}</Text>
              </View>
              <Text className="article-card__summary">{article.summary}</Text>
              {expandedArticle === idx && article.content && (
                <View className="article-card__content">
                  <Text className="article-card__content-text">{article.content}</Text>
                </View>
              )}
              <View className="article-card__footer">
                <Text className="article-card__tag">{article.tag}</Text>
                <Text className="article-card__read">{expandedArticle === idx ? '收起' : '阅读'}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}
