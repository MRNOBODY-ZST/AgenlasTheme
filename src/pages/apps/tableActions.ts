import { descendants } from './catalog'
import { plain, type Block, type Content } from './model'

type Fields = Record<string, string | boolean>
const cell = (...children: Content[]): Block => ({ kind: 'cell', children })
const viewPages: Record<string, string> = {
  'apps/customers/list': 'apps/customers/view',
  'apps/ecommerce/customers/listing': 'apps/ecommerce/customers/details',
  'apps/user-management/users/list': 'apps/user-management/users/view',
}
export function insertDialogRow(path: string, dialog: string, fields: Fields, headers: Block[]) {
  if (
    ![
      'kt_modal_add_permission',
      'kt_modal_update_permission',
      'kt_modal_add_customer',
      'kt_modal_add_user',
    ].includes(dialog)
  )
    return
  const name = String(fields.permission_name || fields.user_name || fields.name || '').trim()
  if (!name) throw new Error('Enter a name to save this record.')
  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  const email = String(fields.email || fields.user_email || '—')
  const lookup: Record<string, string> = {
    'customer name': name,
    user: name,
    name: name,
    email: email,
    company: String(fields.company || ''),
    status: 'Active',
    role: String(fields.user_role || 'Member'),
    'created date': date,
    'joined date': date,
    'last login': 'Never',
  }
  return headers.map((h) => {
    const heading = plain(h).toLowerCase()
    if (!heading) return cell({ kind: 'field', field: 'checkbox' })
    if (heading === 'actions')
      return cell({ kind: 'action', action: 'detail', look: 'button small-button', children: ['Delete'] })
    if (viewPages[path] && ['customer name', 'user'].includes(heading))
      return cell({ kind: 'link', to: viewPages[path], look: 'bold hover-link', children: [name] })
    return cell(lookup[heading] || '—')
  })
}

function download(data: BlobPart, mime: string, name: string) {
  const url = URL.createObjectURL(new Blob([data], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
const escapeXml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)
function csvValue(text: string) {
  const safe = /^[=+@\-\t\r]/.test(text) ? "'" + text : text
  return '"' + safe.replaceAll('"', '""') + '"'
}
export async function exportTable(
  body: Content[],
  extra: Block[][],
  format: string,
  filename: string,
  query: string
) {
  const table = descendants(body).find((n) => n.kind === 'table')
  if (!table?.headers) throw new Error('No table is available to export.')
  const columns = table.headers
    .map((c, i) => ({ label: plain(c), i }))
    .filter((c) => c.label && c.label !== 'Actions')
  const selected = [...extra, ...(table.rows || [])].filter((row) =>
    row.map(plain).join(' ').toLowerCase().includes(query.trim().toLowerCase())
  )
  const rows = [columns.map((c) => c.label), ...selected.map((r) => columns.map((c) => plain(r[c.i] || '')))]
  if (format === 'copy') {
    await navigator.clipboard.writeText(rows.map(r => r.join('\t')).join('\n'))
    return
  }
  if (format === 'pdf') {
    window.print()
    return
  }
  const csv = '\uFEFF' + rows.map((r) => r.map(csvValue).join(',')).join('\r\n')
  if (format.startsWith('excel')) {
    const data = rows
      .map(
        (row) =>
          '<Row>' +
          row.map((c) => '<Cell><Data ss:Type="String">' + escapeXml(c) + '</Data></Cell>').join('') +
          '</Row>'
      )
      .join('')
    const xml =
      '<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Records"><Table>' +
      data +
      '</Table></Worksheet></Workbook>'
    download(xml, 'application/xml', filename + '.xml')
    return
  }
  if (format === 'zip') {
    const { zipSync, strToU8 } = await import('fflate')
    download(
      new Uint8Array(zipSync({ [filename + '.csv']: strToU8(csv) })).buffer,
      'application/zip',
      filename + '.zip'
    )
    return
  }
  download(csv, 'text/csv;charset=utf-8', filename + '.csv')
}
