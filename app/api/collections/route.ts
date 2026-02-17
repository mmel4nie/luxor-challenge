import { PrismaClient, BidStatus } from '@prisma/client'

const prisma = new PrismaClient()

// GET /api/collections
// list of collections
export async function GET() {
  const collections = await prisma.collection.findMany()
  return new Response(JSON.stringify(collections), { status: 200 })
}


// POST /api/collections
// create collection
export async function POST(request: Request) {
  const data = await request.json()
  const collection = await prisma.collection.create({ data })
  return new Response(JSON.stringify(collection), { status: 201 })
}


// PUT /api/collections?id=<id>
// update collection
export async function PUT(request: Request) {
  const url = new URL(request.url)
  const id = url.searchParams.get('id')
  const data = await request.json()

  const collection = await prisma.collection.update({
    where: { id: id! },
    data
  })

  return new Response(JSON.stringify(collection), { status: 200 })
}


// DELETE /api/collections?id=<id>
// delete collection
export async function DELETE(request: Request) {
  const url = new URL(request.url)
  const id = url.searchParams.get('id')

  if (!id) {
    return new Response("id required", { status: 400 })
  }

  // Delete related bids first
  await prisma.bid.deleteMany({
    where: { collection_id: id }
  })

  // Then delete collection
  await prisma.collection.delete({
    where: { id }
  })

  return new Response(JSON.stringify({ message: 'Deleted' }), { status: 200 })
}