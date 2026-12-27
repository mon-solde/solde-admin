import { getRouteApi } from '@tanstack/react-router'
import { Trans } from '@lingui/react/macro'
import { ConfigDrawer } from '@/components/config-drawer'
import { LanguageSwitch } from '@/components/language-switch'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { TasksDialogs } from './components/tasks-dialogs'
import { TasksList } from './components/tasks-list'
import { TasksPrimaryButtons } from './components/tasks-primary-buttons'
import { TasksProvider } from './components/tasks-provider'

const route = getRouteApi('/_authenticated/todo/')

export function Todo() {
  const search = route.useSearch()
  const navigate = route.useNavigate()

  return (
    <TasksProvider>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <LanguageSwitch />
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>
              <Trans>À faire</Trans>
            </h2>
            <p className='text-muted-foreground'>
              <Trans>Ce qu&apos;il reste à faire sur vos véhicules.</Trans>
            </p>
          </div>
          <TasksPrimaryButtons />
        </div>
        <TasksList search={search} navigate={navigate} />
      </Main>

      <TasksDialogs />
    </TasksProvider>
  )
}
