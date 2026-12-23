package com.toolspact

import android.content.ContentValues
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import android.util.Base64
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.ByteArrayInputStream
import java.io.FileInputStream
import java.io.InputStream
import java.net.URLDecoder

class MediaStoreSaverModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = "MediaStoreSaver"

  @ReactMethod
  fun save(source: String, fileName: String, mimeType: String, category: String, promise: Promise) {
    try {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
        promise.reject("UNSUPPORTED_ANDROID", "Android 10 or newer is required to save downloads.")
        return
      }

      val safeCategory = if (category == "image" && (mimeType == "image/x-icon" || mimeType == "image/svg+xml")) {
        "document"
      } else {
        category
      }

      val collection = when (safeCategory) {
        "image" -> MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
        "video" -> MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
        else -> MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
      }
      val relativePath = when (safeCategory) {
        "image" -> "Pictures/ToolsPact"
        "video" -> "Movies/ToolsPact"
        else -> "Download/ToolsPact"
      }
      val values = ContentValues().apply {
        put(MediaStore.MediaColumns.DISPLAY_NAME, fileName)
        put(MediaStore.MediaColumns.MIME_TYPE, mimeType)
        put(MediaStore.MediaColumns.RELATIVE_PATH, relativePath)
        put(MediaStore.MediaColumns.IS_PENDING, 1)
      }
      val resolver = context.contentResolver
      val destination = resolver.insert(collection, values) ?: throw IllegalStateException("Could not create download entry")
      try {
        openSource(source).use { input ->
          resolver.openOutputStream(destination)?.use { output -> input.copyTo(output) }
            ?: throw IllegalStateException("Could not open download destination")
        }
        values.clear()
        values.put(MediaStore.MediaColumns.IS_PENDING, 0)
        resolver.update(destination, values, null, null)
        promise.resolve(destination.toString())
      } catch (error: Exception) {
        resolver.delete(destination, null, null)
        throw error
      }
    } catch (error: Exception) {
      promise.reject("SAVE_FAILED", error.message, error)
    }
  }

  private fun openSource(source: String): InputStream {
    if (source.startsWith("data:")) {
      val comma = source.indexOf(',')
      require(comma >= 0) { "Invalid data URI" }
      val header = source.substring(0, comma)
      val body = source.substring(comma + 1)
      val bytes = if (header.contains(";base64")) Base64.decode(body, Base64.DEFAULT)
        else URLDecoder.decode(body, "UTF-8").toByteArray(Charsets.UTF_8)
      return ByteArrayInputStream(bytes)
    }
    val uri = Uri.parse(source)
    return if (uri.scheme == "content") context.contentResolver.openInputStream(uri)
      ?: throw IllegalArgumentException("Cannot read selected file")
    else FileInputStream(if (uri.scheme == "file") uri.path else source)
  }
}
