import type { Register } from 'claude-code'

import { type Label, LABEL_WIDTH, MAX_CHARS, parse } from './parse'

// Draws each reply label as a colored badge, the way log lines show a level.
// Only the drawing changes: the stored reply keeps its plain text.
// Patterns from status-blocks (MIT) and claude-gfm-render (MIT).

/** Badge colors. Change them here. */
const COLORS: Record<Label, string> = {
  BLOCKED: '#E5484D',
  'NEEDS YOU': '#F5C542',
  CORRECTION: '#FF5FAF',
  DONE: '#3FB950',
  'NOT DONE': '#A371F7',
  INFO: '#4C8DFF',
  RISK: '#F0883E',
  'HOW SURE': '#39C5CF',
  SUGGESTION: '#8B949E',
}

/** Dark text on every badge. */
const BADGE_TEXT = '#111111'

export const register: Register = on => {
  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    const text = e.props.text
    if (text.length > MAX_CHARS) return next(e)
    const segments = parse(text)
    if (segments.length === 0) return next(e)

    const { Box, Text, Markdown } = $.ui.resolve(e)

    const body = (
      <Box flexDirection="column" flexGrow={1} gap={1}>
        {segments.map(s => {
          if (s.kind === 'plain') return <Markdown text={s.text} />
          return (
            <Box flexDirection="row" gap={1}>
              <Box backgroundColor={COLORS[s.label]} paddingX={1} flexShrink={0} alignSelf="flex-start">
                <Text color={BADGE_TEXT} weight="semibold">
                  {s.label.padEnd(LABEL_WIDTH)}
                </Text>
              </Box>
              <Box flexGrow={1} flexShrink={1}>
                {s.text !== '' && <Markdown text={s.text} />}
              </Box>
            </Box>
          )
        })}
      </Box>
    )

    // The terminal opens a reply with a bullet; keep it, since this tree
    // replaces the engine's whole drawing of the block.
    if (e.surface === 'terminal' && e.props.isFirstOfReply) {
      return (
        <Box flexDirection="row">
          <Box width={2} flexShrink={0}>
            <Text>⏺</Text>
          </Box>
          {body}
        </Box>
      )
    }
    return body
  })
}
