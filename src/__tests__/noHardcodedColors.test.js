import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const files = [
  'pages/Messages.jsx',
  'components/messages/ConversationRow.jsx',
  'pages/Conversation.jsx',
  'components/messages/MessageBubbles.jsx',
  'components/ui/BottomNav.jsx',
  'components/layout/Navbar.jsx',
  'components/ui/navItems.js',
  'components/ui/Tabs.jsx',
  'components/ui/UnreadBadge.jsx',
  'components/profile/PrestaDashboardTab.jsx',
  'pages/PrestaireProfile.jsx',
  'components/profile/ProfileHero.jsx',
  'components/profile/PortfolioGrid.jsx',
  'components/profile/ReviewsSection.jsx',
  'components/profile/ContactBar.jsx',
  'components/ui/EmptyState.jsx',
  'components/auth/DashboardRedirect.jsx',
]

const COLOR = /\b(text|bg|border|ring|from|to|via)-(gray|red|blue|amber|green|purple|yellow|orange|slate|zinc|neutral)-\d{2,3}\b/
const EMOJI = /\p{Extended_Pictographic}/u

describe('step B touched screens use tokens only', () => {
  it.each(files)('%s has no palette colour class and no emoji', (f) => {
    const src = readFileSync(resolve(__dirname, '..', f), 'utf8')
    expect(src.match(COLOR)?.[0] ?? null).toBeNull()
    expect(EMOJI.test(src)).toBe(false)
  })
})
