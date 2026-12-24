import mongoose from 'mongoose'
import { connectDB, disconnectDB } from '../config/db.js'
import { Task } from '../models/index.js'

async function verifyDatabaseConnection() {
  let createdTaskId = null

  try {
    await connectDB()

    const dbName = mongoose.connection.name
    if (dbName !== 'focusflow') {
      throw new Error(`Expected database "focusflow", connected to "${dbName}"`)
    }

    const createdTask = await Task.create({
      userId: new mongoose.Types.ObjectId(),
      title: '[DB_VERIFY] MongoDB Atlas connectivity check',
      priority: 'Low',
      category: 'Other',
      status: 'To Do',
      estimatedMinutes: 15,
    })
    createdTaskId = createdTask._id

    const queriedTask = await Task.findById(createdTaskId).lean()
    if (!queriedTask || queriedTask.title !== createdTask.title) {
      throw new Error('Verification task could not be queried back.')
    }

    const totalTasksCount = await Task.countDocuments()

    console.info(
      `[Verify] Success: created and queried test Task (id=${createdTaskId}) in database "${dbName}". Current tasks collection count=${totalTasksCount}.`
    )
  } finally {
    if (createdTaskId) {
      await Task.deleteOne({ _id: createdTaskId })
      console.info(`[Verify] Cleaned up temporary test document (id=${createdTaskId}).`)
    }
    await disconnectDB()
  }
}

verifyDatabaseConnection()
  .then(() => {
    process.exit(0)
  })
  .catch((error) => {
    console.error(`[Verify] Database verification failed: ${error.message}`)
    process.exit(1)
  })
