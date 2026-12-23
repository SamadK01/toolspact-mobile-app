package com.toolspact

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.Matrix
import android.graphics.Paint
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.provider.OpenableColumns
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.InputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.Executors
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt

class ImageProcessorModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  private val executor = Executors.newSingleThreadExecutor()

  override fun getName() = "ImageProcessor"

  @ReactMethod
  fun compressImage(
    sourceUri: String,
    quality: Int,
    format: String,
    maxDimension: Int,
    promise: Promise
  ) {
    executor.execute {
      try {
        val originalSize = readFileSize(sourceUri)
        val raw = decodeBitmap(sourceUri, 4096)
        val origW = raw.width
        val origH = raw.height

        val targetMax = if (maxDimension in 320..4096) maxDimension else 4096
        val bitmap = if (max(origW, origH) > targetMax) {
          val scale = targetMax.toFloat() / max(origW, origH).toFloat()
          val newW = max(1, (origW * scale).roundToInt())
          val newH = max(1, (origH * scale).roundToInt())
          Bitmap.createScaledBitmap(raw, newW, newH, true).also {
            if (it != raw) raw.recycle()
          }
        } else {
          raw
        }

        val clampedQuality = quality.coerceIn(10, 100)
        val (compressFormat, ext) = resolveFormat(format.uppercase())
        val outFile = createCacheFile("compressed", ext)

        FileOutputStream(outFile).use { out ->
          bitmap.compress(compressFormat, clampedQuality, out)
        }
        val width = bitmap.width
        val height = bitmap.height
        bitmap.recycle()

        val compressedSize = outFile.length()
        val effectiveOriginal = if (originalSize > 0L) originalSize else compressedSize

        val result = Arguments.createMap().apply {
          putString("uri", Uri.fromFile(outFile).toString())
          putDouble("size", compressedSize.toDouble())
          putDouble("originalSize", effectiveOriginal.toDouble())
          putInt("width", width)
          putInt("height", height)
          putInt("originalWidth", origW)
          putInt("originalHeight", origH)
        }
        promise.resolve(result)
      } catch (error: Exception) {
        promise.reject("COMPRESS_FAILED", error.message, error)
      }
    }
  }

  @ReactMethod
  fun cropAndRotateImage(
    sourceUri: String,
    aspectRatio: String,
    rotationDegrees: Int,
    flipHorizontal: Boolean,
    flipVertical: Boolean,
    cropPosition: String,
    promise: Promise
  ) {
    executor.execute {
      try {
        val originalSize = readFileSize(sourceUri)
        val original = decodeBitmap(sourceUri, 4096)
        val origW = original.width
        val origH = original.height

        val matrix = Matrix()
        val normalizedRot = ((rotationDegrees % 360) + 360) % 360
        if (normalizedRot != 0) {
          matrix.postRotate(normalizedRot.toFloat())
        }
        if (flipHorizontal || flipVertical) {
          matrix.postScale(if (flipHorizontal) -1f else 1f, if (flipVertical) -1f else 1f)
        }

        val transformed = if (normalizedRot != 0 || flipHorizontal || flipVertical) {
          Bitmap.createBitmap(original, 0, 0, original.width, original.height, matrix, true).also {
            if (it != original) original.recycle()
          }
        } else {
          original
        }

        val targetRatio = when (aspectRatio) {
          "1:1" -> 1.0
          "4:3" -> 4.0 / 3.0
          "3:4" -> 3.0 / 4.0
          "16:9" -> 16.0 / 9.0
          "9:16" -> 9.0 / 16.0
          else -> 0.0
        }

        val finalBitmap = if (targetRatio > 0.0) {
          val srcW = transformed.width
          val srcH = transformed.height
          val srcRatio = srcW.toDouble() / srcH.toDouble()
          val cropW: Int
          val cropH: Int
          if (srcRatio > targetRatio) {
            cropH = srcH
            cropW = max(1, (srcH * targetRatio).roundToInt().coerceAtMost(srcW))
          } else {
            cropW = srcW
            cropH = max(1, (srcW / targetRatio).roundToInt().coerceAtMost(srcH))
          }

          val maxX = max(0, srcW - cropW)
          val maxY = max(0, srcH - cropH)
          val (x, y) = when (cropPosition.lowercase()) {
            "start" -> Pair(0, 0)
            "end" -> Pair(maxX, maxY)
            else -> Pair(maxX / 2, maxY / 2)
          }

          Bitmap.createBitmap(transformed, x, y, cropW, cropH).also {
            if (it != transformed) transformed.recycle()
          }
        } else {
          transformed
        }

        val outFile = createCacheFile("cropped", "jpg")
        FileOutputStream(outFile).use { out ->
          finalBitmap.compress(Bitmap.CompressFormat.JPEG, 94, out)
        }
        val width = finalBitmap.width
        val height = finalBitmap.height
        finalBitmap.recycle()

        val result = Arguments.createMap().apply {
          putString("uri", Uri.fromFile(outFile).toString())
          putDouble("size", outFile.length().toDouble())
          putDouble("originalSize", originalSize.toDouble())
          putInt("width", width)
          putInt("height", height)
          putInt("originalWidth", origW)
          putInt("originalHeight", origH)
        }
        promise.resolve(result)
      } catch (error: Exception) {
        promise.reject("CROP_FAILED", error.message, error)
      }
    }
  }

  @ReactMethod
  fun enhanceImage(
    sourceUri: String,
    mode: String,
    sharpenAmount: Double,
    upscale2x: Boolean,
    promise: Promise
  ) {
    executor.execute {
      try {
        val originalSize = readFileSize(sourceUri)
        val base = decodeBitmap(sourceUri, if (upscale2x) 1400 else 2200)
        val origW = base.width
        val origH = base.height

        val filtered = Bitmap.createBitmap(base.width, base.height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(filtered)
        val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)

        val cm = ColorMatrix()
        when (mode.lowercase()) {
          "bw" -> {
            val gray = ColorMatrix().apply { setSaturation(0f) }
            val contrast = 2.4f
            val translate = (-0.5f * contrast + 0.5f) * 255f + 22f
            val boost = ColorMatrix(
              floatArrayOf(
                contrast, 0f, 0f, 0f, translate,
                0f, contrast, 0f, 0f, translate,
                0f, 0f, contrast, 0f, translate,
                0f, 0f, 0f, 1f, 0f
              )
            )
            cm.postConcat(gray)
            cm.postConcat(boost)
          }
          "grayscale" -> {
            val gray = ColorMatrix().apply { setSaturation(0f) }
            val contrast = 1.25f
            val translate = (-0.5f * contrast + 0.5f) * 255f + 8f
            val boost = ColorMatrix(
              floatArrayOf(
                contrast, 0f, 0f, 0f, translate,
                0f, contrast, 0f, 0f, translate,
                0f, 0f, contrast, 0f, translate,
                0f, 0f, 0f, 1f, 0f
              )
            )
            cm.postConcat(gray)
            cm.postConcat(boost)
          }
          "vibrant" -> {
            val sat = ColorMatrix().apply { setSaturation(1.35f) }
            val contrast = 1.18f
            val translate = (-0.5f * contrast + 0.5f) * 255f + 6f
            val boost = ColorMatrix(
              floatArrayOf(
                contrast, 0f, 0f, 0f, translate,
                0f, contrast, 0f, 0f, translate,
                0f, 0f, contrast, 0f, translate,
                0f, 0f, 0f, 1f, 0f
              )
            )
            cm.postConcat(sat)
            cm.postConcat(boost)
          }
          "enhance" -> {
            val sat = ColorMatrix().apply { setSaturation(1.15f) }
            val contrast = 1.16f
            val translate = (-0.5f * contrast + 0.5f) * 255f + 5f
            val boost = ColorMatrix(
              floatArrayOf(
                contrast, 0f, 0f, 0f, translate,
                0f, contrast, 0f, 0f, translate,
                0f, 0f, contrast, 0f, translate,
                0f, 0f, 0f, 1f, 0f
              )
            )
            cm.postConcat(sat)
            cm.postConcat(boost)
          }
          else -> {
            // "none" / original
          }
        }

        paint.colorFilter = ColorMatrixColorFilter(cm)
        canvas.drawBitmap(base, 0f, 0f, paint)
        base.recycle()

        // Sharpen BEFORE optional 2x upscale -> 4x faster and avoids amplifying upscale artifacts
        val sharpened = if (sharpenAmount > 0.05 && mode.lowercase() != "none") {
          applySharpen(filtered, sharpenAmount.toFloat().coerceIn(0.1f, 1.0f)).also {
            filtered.recycle()
          }
        } else {
          filtered
        }

        val outputBitmap = if (upscale2x) {
          val targetW = min(sharpened.width * 2, 2800)
          val targetH = min(sharpened.height * 2, 2800)
          Bitmap.createScaledBitmap(sharpened, targetW, targetH, true).also {
            if (it != sharpened) sharpened.recycle()
          }
        } else {
          sharpened
        }

        val outFile = createCacheFile("enhanced", "jpg")
        FileOutputStream(outFile).use { out ->
          outputBitmap.compress(Bitmap.CompressFormat.JPEG, 92, out)
        }
        val width = outputBitmap.width
        val height = outputBitmap.height
        outputBitmap.recycle()

        val result = Arguments.createMap().apply {
          putString("uri", Uri.fromFile(outFile).toString())
          putDouble("size", outFile.length().toDouble())
          putDouble("originalSize", originalSize.toDouble())
          putInt("width", width)
          putInt("height", height)
          putInt("originalWidth", origW)
          putInt("originalHeight", origH)
        }
        promise.resolve(result)
      } catch (error: Exception) {
        promise.reject("ENHANCE_FAILED", error.message, error)
      }
    }
  }

  @ReactMethod
  fun extractColors(sourceUri: String, count: Int, promise: Promise) {
    executor.execute {
      try {
        val raw = decodeBitmap(sourceUri, 256)
        val thumb = Bitmap.createScaledBitmap(raw, 64, 64, true)
        if (thumb != raw) raw.recycle()

        val pixels = IntArray(thumb.width * thumb.height)
        thumb.getPixels(pixels, 0, thumb.width, 0, 0, thumb.width, thumb.height)
        thumb.recycle()

        val validPixels = ArrayList<Int>(pixels.size)
        val bucketCounts = HashMap<Int, Long>()
        val bucketR = HashMap<Int, Long>()
        val bucketG = HashMap<Int, Long>()
        val bucketB = HashMap<Int, Long>()

        for (px in pixels) {
          if (Color.alpha(px) < 128) continue
          validPixels.add(px)
          val r = Color.red(px)
          val g = Color.green(px)
          val b = Color.blue(px)
          val key = ((r shr 4) shl 8) or ((g shr 4) shl 4) or (b shr 4)
          bucketCounts[key] = (bucketCounts[key] ?: 0L) + 1L
          bucketR[key] = (bucketR[key] ?: 0L) + r.toLong()
          bucketG[key] = (bucketG[key] ?: 0L) + g.toLong()
          bucketB[key] = (bucketB[key] ?: 0L) + b.toLong()
        }

        val sorted = bucketCounts.entries.sortedByDescending { it.value }
        val maxSwatches = count.coerceIn(3, 8)
        val seeds = ArrayList<IntArray>()

        for (entry in sorted) {
          val key = entry.key
          val c = entry.value
          val r = (bucketR[key]!! / c).toInt()
          val g = (bucketG[key]!! / c).toInt()
          val b = (bucketB[key]!! / c).toInt()
          val tooClose = seeds.any { s -> abs(r - s[0]) + abs(g - s[1]) + abs(b - s[2]) < 52 }
          if (!tooClose) {
            seeds.add(intArrayOf(r, g, b))
            if (seeds.size >= maxSwatches) break
          }
        }

        if (seeds.isEmpty()) {
          seeds.add(intArrayOf(99, 102, 241))
        }

        // 2-pass k-means assignment so percentages accurately represent full image coverage (~100%)
        val k = seeds.size
        var centroids = seeds
        var clusterCounts = LongArray(k)

        for (pass in 0 until 2) {
          val sumR = LongArray(k)
          val sumG = LongArray(k)
          val sumB = LongArray(k)
          clusterCounts = LongArray(k)

          for (px in validPixels) {
            val r = Color.red(px)
            val g = Color.green(px)
            val b = Color.blue(px)
            var bestIdx = 0
            var bestDist = Int.MAX_VALUE
            for (ci in 0 until k) {
              val dr = r - centroids[ci][0]
              val dg = g - centroids[ci][1]
              val db = b - centroids[ci][2]
              val dist = dr * dr + dg * dg + db * db
              if (dist < bestDist) {
                bestDist = dist
                bestIdx = ci
              }
            }
            clusterCounts[bestIdx]++
            sumR[bestIdx] += r.toLong()
            sumG[bestIdx] += g.toLong()
            sumB[bestIdx] += b.toLong()
          }

          val nextCentroids = ArrayList<IntArray>(k)
          for (ci in 0 until k) {
            val cnt = clusterCounts[ci]
            if (cnt > 0L) {
              nextCentroids.add(intArrayOf((sumR[ci] / cnt).toInt(), (sumG[ci] / cnt).toInt(), (sumB[ci] / cnt).toInt()))
            } else {
              nextCentroids.add(centroids[ci])
            }
          }
          centroids = nextCentroids
        }

        val total = max(1L, validPixels.size.toLong())
        val finalOrder = (0 until k)
          .filter { clusterCounts[it] > 0L }
          .sortedByDescending { clusterCounts[it] }

        val array = Arguments.createArray()
        for (ci in finalOrder) {
          val r = centroids[ci][0]
          val g = centroids[ci][1]
          val b = centroids[ci][2]
          val pct = (clusterCounts[ci].toDouble() * 100.0 / total.toDouble())
          val hex = String.format("#%02X%02X%02X", r, g, b)
          val hsl = rgbToHsl(r, g, b)
          val luminance = relativeLuminance(r, g, b)
          val contrastText = if (luminance > 0.35) "Dark Text" else "Light Text"

          val map = Arguments.createMap().apply {
            putString("hex", hex)
            putString("rgb", "rgb($r, $g, $b)")
            putString("hsl", "hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)")
            putDouble("percentage", (pct * 10.0).roundToInt() / 10.0)
            putString("contrast", contrastText)
          }
          array.pushMap(map)
        }
        promise.resolve(array)
      } catch (error: Exception) {
        promise.reject("COLOR_EXTRACT_FAILED", error.message, error)
      }
    }
  }

  @ReactMethod
  fun generateFaviconIco(sourceUri: String, sizes: ReadableArray, promise: Promise) {
    executor.execute {
      try {
        val original = decodeBitmap(sourceUri, 1024)
        val side = min(original.width, original.height)
        val square = Bitmap.createBitmap(
          original,
          (original.width - side) / 2,
          (original.height - side) / 2,
          side,
          side
        )
        if (square != original) original.recycle()

        val sizeList = ArrayList<Int>()
        for (i in 0 until sizes.size()) {
          val sz = sizes.getInt(i)
          if (sz in 16..256) sizeList.add(sz)
        }
        if (sizeList.isEmpty()) {
          sizeList.addAll(listOf(16, 32, 48, 64, 128, 256))
        }

        val pngEntries = ArrayList<Pair<Int, ByteArray>>()
        for (sz in sizeList) {
          val resized = Bitmap.createScaledBitmap(square, sz, sz, true)
          val baos = ByteArrayOutputStream()
          resized.compress(Bitmap.CompressFormat.PNG, 100, baos)
          if (resized != square) resized.recycle()
          pngEntries.add(Pair(sz, baos.toByteArray()))
        }
        square.recycle()

        val count = pngEntries.size
        val headerSize = 6 + count * 16
        val totalSize = headerSize + pngEntries.sumOf { it.second.size }
        val buffer = ByteBuffer.allocate(totalSize).order(ByteOrder.LITTLE_ENDIAN)

        buffer.putShort(0)
        buffer.putShort(1)
        buffer.putShort(count.toShort())

        var offset = headerSize
        for ((sz, bytes) in pngEntries) {
          val dimByte = if (sz >= 256) 0 else sz
          buffer.put(dimByte.toByte())
          buffer.put(dimByte.toByte())
          buffer.put(0.toByte())
          buffer.put(0.toByte())
          buffer.putShort(1)
          buffer.putShort(32)
          buffer.putInt(bytes.size)
          buffer.putInt(offset)
          offset += bytes.size
        }

        for ((_, bytes) in pngEntries) {
          buffer.put(bytes)
        }

        val outFile = createCacheFile("favicon", "ico")
        FileOutputStream(outFile).use { out ->
          out.write(buffer.array())
        }

        val result = Arguments.createMap().apply {
          putString("uri", Uri.fromFile(outFile).toString())
          putDouble("size", outFile.length().toDouble())
          putInt("count", count)
        }
        promise.resolve(result)
      } catch (error: Exception) {
        promise.reject("ICO_FAILED", error.message, error)
      }
    }
  }

  private fun relativeLuminance(r: Int, g: Int, b: Int): Double {
    fun linear(v: Int): Double {
      val s = v / 255.0
      return if (s <= 0.03928) s / 12.92 else ((s + 0.055) / 1.055).pow(2.4)
    }
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  }

  private fun applySharpen(src: Bitmap, strength: Float): Bitmap {
    val w = src.width
    val h = src.height
    val inPixels = IntArray(w * h)
    val outPixels = IntArray(w * h)
    src.getPixels(inPixels, 0, w, 0, 0, w, h)

    val centerWeight = 1f + 4f * strength
    val neighborWeight = -strength

    for (y in 0 until h) {
      val rowOffset = y * w
      for (x in 0 until w) {
        val idx = rowOffset + x
        if (x == 0 || y == 0 || x == w - 1 || y == h - 1) {
          outPixels[idx] = inPixels[idx]
          continue
        }
        val c = inPixels[idx]
        val t = inPixels[idx - w]
        val b = inPixels[idx + w]
        val l = inPixels[idx - 1]
        val r = inPixels[idx + 1]

        val cr = (Color.red(c) * centerWeight + (Color.red(t) + Color.red(b) + Color.red(l) + Color.red(r)) * neighborWeight).roundToInt().coerceIn(0, 255)
        val cg = (Color.green(c) * centerWeight + (Color.green(t) + Color.green(b) + Color.green(l) + Color.green(r)) * neighborWeight).roundToInt().coerceIn(0, 255)
        val cb = (Color.blue(c) * centerWeight + (Color.blue(t) + Color.blue(b) + Color.blue(l) + Color.blue(r)) * neighborWeight).roundToInt().coerceIn(0, 255)
        outPixels[idx] = Color.argb(Color.alpha(c), cr, cg, cb)
      }
    }

    val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
    out.setPixels(outPixels, 0, w, 0, 0, w, h)
    return out
  }

  private fun rgbToHsl(r: Int, g: Int, b: Int): IntArray {
    val rf = r / 255f
    val gf = g / 255f
    val bf = b / 255f
    val maxVal = max(rf, max(gf, bf))
    val minVal = min(rf, min(gf, bf))
    val l = (maxVal + minVal) / 2f
    var h = 0f
    var s = 0f
    if (maxVal != minVal) {
      val d = maxVal - minVal
      s = if (l > 0.5f) d / (2f - maxVal - minVal) else d / (maxVal + minVal)
      h = when (maxVal) {
        rf -> (gf - bf) / d + (if (gf < bf) 6f else 0f)
        gf -> (bf - rf) / d + 2f
        else -> (rf - gf) / d + 4f
      }
      h /= 6f
    }
    return intArrayOf((h * 360f).roundToInt(), (s * 100f).roundToInt(), (l * 100f).roundToInt())
  }

  private fun resolveFormat(fmtUpper: String): Pair<Bitmap.CompressFormat, String> {
    return when (fmtUpper) {
      "PNG" -> Pair(Bitmap.CompressFormat.PNG, "png")
      "WEBP" -> {
        val webpFmt = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
          Bitmap.CompressFormat.WEBP_LOSSY
        } else {
          @Suppress("DEPRECATION")
          Bitmap.CompressFormat.WEBP
        }
        Pair(webpFmt, "webp")
      }
      else -> Pair(Bitmap.CompressFormat.JPEG, "jpg")
    }
  }

  private fun createCacheFile(prefix: String, ext: String): File {
    return File(context.cacheDir, "${prefix}_${System.currentTimeMillis()}.$ext")
  }

  private fun readFileSize(sourceUri: String): Long {
    return try {
      val uri = Uri.parse(sourceUri)
      if (uri.scheme == "content") {
        context.contentResolver.query(uri, arrayOf(OpenableColumns.SIZE), null, null, null)?.use { cursor ->
          val idx = cursor.getColumnIndex(OpenableColumns.SIZE)
          if (idx >= 0 && cursor.moveToFirst() && !cursor.isNull(idx)) {
            return cursor.getLong(idx)
          }
        }
        context.contentResolver.openAssetFileDescriptor(uri, "r")?.use { it.length } ?: 0L
      } else {
        val path = if (uri.scheme == "file") uri.path ?: sourceUri else sourceUri
        File(path).length()
      }
    } catch (_: Exception) {
      0L
    }
  }

  private fun openStream(sourceUri: String): InputStream {
    val uri = Uri.parse(sourceUri)
    return if (uri.scheme == "content") {
      context.contentResolver.openInputStream(uri)
        ?: throw IllegalArgumentException("Cannot open content URI: $sourceUri")
    } else {
      val path = if (uri.scheme == "file") uri.path ?: sourceUri else sourceUri
      FileInputStream(path)
    }
  }

  private fun readExifOrientation(sourceUri: String): Int {
    return try {
      openStream(sourceUri).use { stream ->
        ExifInterface(stream).getAttributeInt(
          ExifInterface.TAG_ORIENTATION,
          ExifInterface.ORIENTATION_NORMAL
        )
      }
    } catch (_: Exception) {
      ExifInterface.ORIENTATION_NORMAL
    }
  }

  private fun applyExifOrientation(bitmap: Bitmap, orientation: Int): Bitmap {
    val matrix = Matrix()
    when (orientation) {
      ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.setScale(-1f, 1f)
      ExifInterface.ORIENTATION_ROTATE_180 -> matrix.setRotate(180f)
      ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.setScale(1f, -1f)
      ExifInterface.ORIENTATION_TRANSPOSE -> {
        matrix.setRotate(90f)
        matrix.postScale(-1f, 1f)
      }
      ExifInterface.ORIENTATION_ROTATE_90 -> matrix.setRotate(90f)
      ExifInterface.ORIENTATION_TRANSVERSE -> {
        matrix.setRotate(-90f)
        matrix.postScale(-1f, 1f)
      }
      ExifInterface.ORIENTATION_ROTATE_270 -> matrix.setRotate(270f)
      else -> return bitmap
    }
    return try {
      val rotated = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
      if (rotated != bitmap) bitmap.recycle()
      rotated
    } catch (_: Exception) {
      bitmap
    }
  }

  private fun decodeBitmap(sourceUri: String, maxDim: Int): Bitmap {
    val orientation = readExifOrientation(sourceUri)
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    openStream(sourceUri).use { BitmapFactory.decodeStream(it, null, bounds) }

    var inSampleSize = 1
    while (bounds.outWidth / inSampleSize > maxDim || bounds.outHeight / inSampleSize > maxDim) {
      inSampleSize *= 2
    }

    val opts = BitmapFactory.Options().apply {
      this.inSampleSize = inSampleSize
      inPreferredConfig = Bitmap.Config.ARGB_8888
    }
    val decoded = openStream(sourceUri).use { BitmapFactory.decodeStream(it, null, opts) }
      ?: throw IllegalArgumentException("Unable to decode image file")
    return applyExifOrientation(decoded, orientation)
  }
}
