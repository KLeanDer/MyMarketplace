import { useState, useEffect } from 'react'
import * as nsfwjs from 'nsfwjs'
import * as tf from '@tensorflow/tfjs'

// Пороги
const BLOCK_THRESHOLD_MAIN = 0.6     // основной порог
const BLOCK_THRESHOLD_SEXY = 0.7     // чуть мягче для "Sexy"

// Категории, которые блокируем
const BLOCKED_CLASSES = ['Porn', 'Hentai', 'Sexy']

export const useNsfwCheck = () => {
  const [model, setModel] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Загрузка модели один раз
  useEffect(() => {
    const loadModel = async () => {
      try {
        await tf.ready()
        const loadedModel = await nsfwjs.load(undefined, { size: 299 })
        setModel(loadedModel)
        console.log('✅ NSFW-модель загружена.')
      } catch (err) {
        console.error('Ошибка загрузки NSFW-модели:', err)
      } finally {
        setIsLoading(false)
      }
    }
    loadModel()
  }, [])

  /**
   * Проверяет файл изображения перед загрузкой
   * @param {File} file - файл из input type="file"
   * @returns {Promise<{isBlocked: boolean, predictions: object[]}>}
   */
  const checkImage = async (file) => {
    if (!model) {
      console.warn('Модель ещё не загружена.')
      return { isBlocked: false, predictions: [] }
    }

    const img = document.createElement('img')
    const objectUrl = URL.createObjectURL(file)
    img.src = objectUrl
    img.crossOrigin = 'anonymous'

    return new Promise((resolve, reject) => {
      img.onload = async () => {
        try {
          // Создаём canvas для точного анализа
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          canvas.width = img.width
          canvas.height = img.height
          ctx.drawImage(img, 0, 0, img.width, img.height)

          const predictions = await model.classify(canvas)
          URL.revokeObjectURL(objectUrl)

          let isBlocked = false
          for (const pred of predictions) {
            const prob = pred.probability
            const cls = pred.className
            if (
              BLOCKED_CLASSES.includes(cls) &&
              ((cls === 'Sexy' && prob > BLOCK_THRESHOLD_SEXY) ||
                (cls !== 'Sexy' && prob > BLOCK_THRESHOLD_MAIN))
            ) {
              isBlocked = true
              break
            }
          }

          resolve({ isBlocked, predictions })
        } catch (err) {
          console.error('Ошибка анализа NSFW:', err)
          URL.revokeObjectURL(objectUrl)
          reject(err)
        }
      }

      img.onerror = (err) => {
        URL.revokeObjectURL(objectUrl)
        reject(err)
      }
    })
  }

  return { checkImage, isLoadingModel: isLoading }
}
