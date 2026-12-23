package com.toolspact

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.pdf.PdfDocument
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.provider.OpenableColumns
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.Executors
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

class PdfProcessorModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  private val executor = Executors.newSingleThreadExecutor()

  override fun getName() = "PdfProcessor"

  @ReactMethod
  fun compressPdf(sourceUri: String, preset: String, promise: Promise) {
    executor.execute {
      var tempCopy: File? = null
      var pfd: ParcelFileDescriptor? = null
      var renderer: PdfRenderer? = null
      val outPdf = PdfDocument()

      try {
        val originalSize = readFileSize(sourceUri)
        val uri = Uri.parse(sourceUri)

        pfd = if (uri.scheme == "content") {
          // Copy to temp file if content provider doesn't support random-access seek required by PdfRenderer
          val tmp = File(context.cacheDir, "pdf_src_${System.currentTimeMillis()}.pdf")
          context.contentResolver.openInputStream(uri)?.use { input ->
            FileOutputStream(tmp).use { output -> input.copyTo(output) }
          } ?: throw IllegalArgumentException("Cannot read selected PDF file")
          tempCopy = tmp
          ParcelFileDescriptor.open(tmp, ParcelFileDescriptor.MODE_READ_ONLY)
        } else {
          val path = if (uri.scheme == "file") uri.path ?: sourceUri else sourceUri
          ParcelFileDescriptor.open(File(path), ParcelFileDescriptor.MODE_READ_ONLY)
        }

        renderer = PdfRenderer(pfd)
        val pageCount = renderer.pageCount
        if (pageCount <= 0) {
          throw IllegalArgumentException("PDF has no pages")
        }

        // Scale factor relative to 72pt PDF units + JPEG quality
        val (renderScale, jpegQuality, maxBitmapSide) = when (preset.lowercase()) {
          "low" -> Triple(1.1f, 42, 1000)
          "high" -> Triple(1.85f, 78, 1800)
          else -> Triple(1.45f, 60, 1400) // "medium" / balanced
        }

        val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)

        for (i in 0 until pageCount) {
          val page = renderer.openPage(i)
          val pageW = max(1, page.width)
          val pageH = max(1, page.height)

          var bmpW = max(1, (pageW * renderScale).roundToInt())
          var bmpH = max(1, (pageH * renderScale).roundToInt())
          val maxSide = max(bmpW, bmpH)
          if (maxSide > maxBitmapSide) {
            val down = maxBitmapSide.toFloat() / maxSide.toFloat()
            bmpW = max(1, (bmpW * down).roundToInt())
            bmpH = max(1, (bmpH * down).roundToInt())
          }

          val rendered = Bitmap.createBitmap(bmpW, bmpH, Bitmap.Config.ARGB_8888)
          rendered.eraseColor(Color.WHITE)
          page.render(rendered, null, null, PdfRenderer.Page.RENDER_MODE_FOR_PRINT)
          page.close()

          // Recompress bitmap through JPEG to dramatically shrink image-heavy PDFs
          val jpegStream = ByteArrayOutputStream()
          rendered.compress(Bitmap.CompressFormat.JPEG, jpegQuality, jpegStream)
          rendered.recycle()

          val jpegBytes = jpegStream.toByteArray()
          val recompressed = BitmapFactory.decodeByteArray(jpegBytes, 0, jpegBytes.size)
            ?: throw IllegalStateException("Failed to decode compressed page bitmap")

          val pageInfo = PdfDocument.PageInfo.Builder(pageW, pageH, i + 1).create()
          val outPage = outPdf.startPage(pageInfo)
          val canvas: Canvas = outPage.canvas
          canvas.drawColor(Color.WHITE)
          canvas.drawBitmap(recompressed, null, Rect(0, 0, pageW, pageH), paint)
          outPdf.finishPage(outPage)
          recompressed.recycle()
        }

        val outFile = File(context.cacheDir, "compressed_pdf_${System.currentTimeMillis()}.pdf")
        FileOutputStream(outFile).use { out ->
          outPdf.writeTo(out)
        }

        val compressedSize = outFile.length()
        val effectiveOriginal = if (originalSize > 0L) originalSize else (tempCopy?.length() ?: compressedSize)

        val result = Arguments.createMap().apply {
          putString("uri", Uri.fromFile(outFile).toString())
          putDouble("size", compressedSize.toDouble())
          putDouble("originalSize", effectiveOriginal.toDouble())
          putInt("pageCount", pageCount)
        }
        promise.resolve(result)
      } catch (error: Exception) {
        promise.reject("PDF_COMPRESS_FAILED", error.message, error)
      } finally {
        try { outPdf.close() } catch (_: Exception) {}
        try { renderer?.close() } catch (_: Exception) {}
        try { pfd?.close() } catch (_: Exception) {}
        try { tempCopy?.delete() } catch (_: Exception) {}
      }
    }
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
}
