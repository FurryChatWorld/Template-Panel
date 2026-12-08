import type { Component } from 'vue'
import {
  DataAnalysis,
  Document,
  FolderOpened,
  Setting,
  User,
} from '@element-plus/icons-vue'
import logo from '@images/logo.png'

export interface NavItem {
  path: string
  label: string
  icon: Component
  description?: string
}

export interface FooterLink {
  name: string
  url: string
}

export interface FooterSection {
  title: string
  links: FooterLink[]
}

/**
 * 站点级配置
 * ------------------------------------------------------------
 * 复制模版创建新站点时，优先修改这里的品牌名、导航与页脚，
 * 无需逐个页面替换文案。
 */
export const appConfig = {
  name: 'FurryChatWorld',
  badge: 'PANEL',
  title: '管理面板模版',
  description: '基于 Vue 3 + TypeScript + Element Plus 的管理面板前端模版。',
  logo,
  copyright: '© 2024 – {year} FurryChatWorld. All rights reserved.',
  nav: [
    {
      path: '/',
      label: '数据概览',
      icon: DataAnalysis,
      description: '关键指标与近期动态',
    },
    {
      path: '/users',
      label: '用户管理',
      icon: User,
      description: '账户资料、角色与状态',
    },
    {
      path: '/articles',
      label: '内容管理',
      icon: Document,
      description: '内容发布、审核与维护',
    },
    {
      path: '/categories',
      label: '分类管理',
      icon: FolderOpened,
      description: '内容分类与使用情况',
    },
    {
      path: '/settings',
      label: '系统设置',
      icon: Setting,
      description: '站点信息与运行开关',
    },
  ] satisfies NavItem[],
  footer: {
    description: 'FurryChatWorld · 信息聚合社区。\n本仓库为管理面板前端模版，可按需裁剪业务模块。',
    sections: [
      {
        title: '仓库',
        links: [
          { name: 'Template-Panel', url: 'https://github.com/FurryChatWorld/Template-Panel' },
          { name: 'Template-Backend', url: 'https://github.com/FurryChatWorld/Template-Backend' },
          { name: 'Template-Frontend', url: 'https://github.com/FurryChatWorld/Template-Frontend' },
        ],
      },
      {
        title: '社区',
        links: [
          { name: 'FurryChatWorld', url: 'https://furcw.net' },
          { name: '问题反馈', url: 'mailto:contact@furcw.net' },
        ],
      },
    ] satisfies FooterSection[],
    contact: {
      name: 'contact@furcw.net',
      url: 'mailto:contact@furcw.net',
    },
  },
}

export const DEFAULT_PAGE_SIZE = 10