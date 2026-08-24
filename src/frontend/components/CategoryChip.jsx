import { useState } from 'react'
import { Chip, Menu, MenuItem, ListItemText, Divider } from '@mui/material'
import { useResults } from './ResultsContext'

// The "Interpreted as" transparency chip (Part E.5): shows which category
// rule matched the query, and lets the user override it and re-run the
// search without retyping their query.
export default function CategoryChip() {
  const { categoryInfo, allCategoryRules, categoryOverrideId, setCategoryOverrideId } = useResults()
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)

  return (
    <>
      <Chip
        label={`Interpreted as: ${categoryInfo.label}`}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        color="primary"
        variant={categoryOverrideId ? 'filled' : 'outlined'}
        aria-haspopup="listbox"
        aria-expanded={open}
      />
      <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
        <MenuItem
          selected={!categoryOverrideId}
          onClick={() => {
            setCategoryOverrideId(null)
            setAnchorEl(null)
          }}
        >
          <ListItemText primary="Auto-detect from query" />
        </MenuItem>
        <Divider />
        {allCategoryRules.map((rule) => (
          <MenuItem
            key={rule.id}
            selected={categoryOverrideId === rule.id}
            onClick={() => {
              setCategoryOverrideId(rule.id)
              setAnchorEl(null)
            }}
          >
            <ListItemText primary={rule.label} />
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
