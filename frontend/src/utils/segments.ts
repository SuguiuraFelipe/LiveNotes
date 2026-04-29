export interface Segment {
  text: string
  authorName: string
}

export function segmentsToText(segments: Segment[]): string {
  return segments.map(s => s.text).join('')
}

function pushOrMerge(result: Segment[], seg: Segment) {
  if (!seg.text) return
  const last = result[result.length - 1]
  if (last && last.authorName === seg.authorName) {
    last.text += seg.text
  } else {
    result.push({ ...seg })
  }
}

/**
 * Applies an edit to the segments array.
 * Uses common-prefix / common-suffix diff to find what changed,
 * then attributes the new characters to `authorName` while preserving
 * existing authorship for unchanged text.
 */
export function applyEdit(
  oldSegments: Segment[],
  newText: string,
  authorName: string,
): Segment[] {
  const oldText = segmentsToText(oldSegments)
  if (oldText === newText) return oldSegments

  // Common prefix
  let pre = 0
  const maxPre = Math.min(oldText.length, newText.length)
  while (pre < maxPre && oldText[pre] === newText[pre]) pre++

  // Common suffix (can't overlap the prefix)
  let suf = 0
  const maxSuf = Math.min(oldText.length - pre, newText.length - pre)
  while (
    suf < maxSuf &&
    oldText[oldText.length - 1 - suf] === newText[newText.length - 1 - suf]
  ) suf++

  const deleteLen = oldText.length - pre - suf
  const deleteEnd = pre + deleteLen
  const inserted = newText.slice(pre, newText.length - suf || newText.length)

  const result: Segment[] = []
  let pos = 0
  let insertedYet = false

  for (const seg of oldSegments) {
    const segStart = pos
    const segEnd = pos + seg.text.length
    pos = segEnd

    // Prefix part of this segment
    if (segStart < pre) {
      pushOrMerge(result, {
        text: seg.text.slice(0, Math.min(segEnd, pre) - segStart),
        authorName: seg.authorName,
      })
    }

    // Insert the new text at position `pre` (first segment that reaches it)
    if (!insertedYet && segEnd >= pre && segStart <= pre) {
      insertedYet = true
      if (inserted) pushOrMerge(result, { text: inserted, authorName })
    }

    // Suffix part of this segment (after the deleted range)
    const suffixStart = Math.max(segStart, deleteEnd)
    if (suffixStart < segEnd) {
      pushOrMerge(result, {
        text: seg.text.slice(suffixStart - segStart),
        authorName: seg.authorName,
      })
    }
  }

  if (!insertedYet && inserted) {
    pushOrMerge(result, { text: inserted, authorName })
  }

  return result
}
