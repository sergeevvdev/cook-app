import { listCategories } from '../../../server/recipes'

export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json(listCategories())
}
