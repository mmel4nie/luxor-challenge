import { PrismaClient, BidStatus } from '@prisma/client'
import { faker } from '@faker-js/faker'

const prisma = new PrismaClient()

async function main() {
  console.log("adding seed data")

  // Clear existing data
  await prisma.bid.deleteMany()
  await prisma.collection.deleteMany()
  await prisma.user.deleteMany()

  // Create Users
  const users = []
  for (let i = 0; i < 15; i++) {
    const user = await prisma.user.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email()
      }
    })
    users.push(user)
  }

  console.log("users created successfully")

  // Create Collections
  for (let i = 0; i < 100; i++) {
    const collection = await prisma.collection.create({
      data: {
        name: faker.commerce.productName(),
        descriptions: faker.commerce.productDescription(),
        stocks: faker.number.int({ min: 5, max: 100 }),
        price: parseFloat(faker.commerce.price({ min: 50, max: 500 })),
      }
    })

    // Create 10 bids per collection
    for (let j = 0; j < 10; j++) {
      const randomUser = users[Math.floor(Math.random() * users.length)]

      await prisma.bid.create({
        data: {
          collection_id: collection.id,
          user_id: randomUser.id,
          price: parseFloat(
            faker.commerce.price({
              min: collection.price * 0.8,
              max: collection.price * 1.2
            })
          )
        }
      })
    }
  }

  console.log("seed data completed")
}

// error catching and close db connection
main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })