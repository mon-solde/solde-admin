import { msg } from '@lingui/core/macro'
import {
  PiggyBank,
  Repeat,
  Wallet,
  Users,
  Car,
  Handshake,
  ListTodo,
  Banknote,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  navGroups: [
    {
      title: msg`Général`,
      items: [
        {
          title: msg`Suivi mensuel`,
          url: '/budget',
          icon: Wallet,
        },
        {
          title: msg`Revenus mensuels`,
          url: '/income-sources',
          icon: Banknote,
        },
        {
          title: msg`Charges mensuelles`,
          url: '/subscriptions',
          icon: Repeat,
        },
        {
          title: msg`Dettes`,
          url: '/dettes',
          icon: Handshake,
        },
        {
          title: msg`Épargne`,
          url: '/savings',
          icon: PiggyBank,
        },
        {
          title: msg`Véhicules`,
          url: '/vehicles',
          icon: Car,
        },
        {
          title: msg`À faire`,
          url: '/todo',
          icon: ListTodo,
        },
        {
          title: msg`Mes contacts`,
          url: '/contacts',
          icon: Users,
        },
      ],
    },
  ],
}
