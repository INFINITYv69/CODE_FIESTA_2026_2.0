import { PrismaClient } from '@prisma/client'

async function main() {
  const prisma = new PrismaClient()
  try {
    console.log('Testing connection...')
    const result = await prisma.$queryRaw`SELECT 1`
    console.log('Connection successful:', result)
    
    const users = await prisma.user.findMany()
    console.log('Users count:', users.length)
    
    const categories = await prisma.category.findMany()
    console.log('Categories count:', categories.length)
    
  } catch (error) {
    console.error('Connection failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()
