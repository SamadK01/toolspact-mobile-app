package com.toolspact

import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.OpenableColumns
import androidx.annotation.OptIn
import androidx.media3.common.Effect
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.DefaultEncoderFactory
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.EditedMediaItemSequence
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.Transformer
import androidx.media3.transformer.VideoEncoderSettings
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import java.io.File
import java.util.concurrent.Executors

@OptIn(UnstableApi::class)
class VideoProcessorModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  private val mainHandler = Handler(Looper.getMainLooper())
  private val infoExecutor = Executors.newSingleThreadExecutor()

  override fun getName() = "VideoProcessor"

  @ReactMethod
  fun getVideoInfo(sourceUri: String, promise: Promise) {
    infoExecutor.execute {
      val retriever = MediaMetadataRetriever()
      try {
        val uri = parseSourceUri(sourceUri)
        if (uri.scheme == "content") {
          retriever.setDataSource(context, uri)
        } else {
          retriever.setDataSource(uri.path ?: sourceUri)
        }
        val durationMs = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull() ?: 0L
        val rawW = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH)?.toIntOrNull() ?: 0
        val rawH = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT)?.toIntOrNull() ?: 0
        val rotation = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION)?.toIntOrNull() ?: 0
        val bitrate = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE)?.toLongOrNull() ?: 0L
        val size = readFileSize(sourceUri)

        val displayW = if (rotation == 90 || rotation == 270) rawH else rawW
        val displayH = if (rotation == 90 || rotation == 270) rawW else rawH

        val map = Arguments.createMap().apply {
          putDouble("durationMs", durationMs.toDouble())
          putInt("width", displayW)
          putInt("height", displayH)
          putInt("rotation", rotation)
          putDouble("size", size.toDouble())
          putDouble("bitrate", bitrate.toDouble())
        }
        promise.resolve(map)
      } catch (error: Exception) {
        promise.reject("VIDEO_INFO_FAILED", error.message, error)
      } finally {
        try { retriever.release() } catch (_: Exception) {}
      }
    }
  }

  @ReactMethod
  fun compressVideo(sourceUri: String, resolution: String, quality: String, promise: Promise) {
    val originalSize = readFileSize(sourceUri)
    val uri = parseSourceUri(sourceUri)
    val outFile = File(context.cacheDir, "compressed_video_${System.currentTimeMillis()}.mp4")

    val targetShortSide = when (resolution.lowercase()) {
      "480p" -> 480
      "1080p" -> 1080
      else -> 720
    }
    val targetBitrate = when (resolution.lowercase()) {
      "480p" -> when (quality.lowercase()) {
        "low" -> 600_000
        "high" -> 1_300_000
        else -> 900_000
      }
      "1080p" -> when (quality.lowercase()) {
        "low" -> 2_200_000
        "high" -> 4_500_000
        else -> 3_200_000
      }
      else -> when (quality.lowercase()) {
        "low" -> 1_100_000
        "high" -> 2_500_000
        else -> 1_700_000
      }
    }

    mainHandler.post {
      try {
        val mediaItem = MediaItem.fromUri(uri)
        val videoEffects = listOf<Effect>(Presentation.createForHeight(targetShortSide))
        val editedItem = EditedMediaItem.Builder(mediaItem)
          .setEffects(Effects(emptyList(), videoEffects))
          .build()

        val encoderFactory = DefaultEncoderFactory.Builder(context)
          .setRequestedVideoEncoderSettings(
            VideoEncoderSettings.Builder().setBitrate(targetBitrate).build()
          )
          .build()

        val transformer = Transformer.Builder(context)
          .setVideoMimeType(MimeTypes.VIDEO_H264)
          .setAudioMimeType(MimeTypes.AUDIO_AAC)
          .setEncoderFactory(encoderFactory)
          .addListener(object : Transformer.Listener {
            override fun onCompleted(composition: Composition, exportResult: ExportResult) {
              resolveOutput(outFile, originalSize, exportResult, promise)
            }

            override fun onError(
              composition: Composition,
              exportResult: ExportResult,
              exportException: ExportException
            ) {
              outFile.delete()
              promise.reject("VIDEO_COMPRESS_FAILED", exportException.message ?: "Video compression failed", exportException)
            }
          })
          .build()

        transformer.start(editedItem, outFile.absolutePath)
      } catch (error: Exception) {
        outFile.delete()
        promise.reject("VIDEO_COMPRESS_FAILED", error.message, error)
      }
    }
  }

  @ReactMethod
  fun editVideo(
    sourceUri: String,
    aspectRatio: String,
    startMs: Double,
    endMs: Double,
    promise: Promise
  ) {
    val originalSize = readFileSize(sourceUri)
    val uri = parseSourceUri(sourceUri)
    val outFile = File(context.cacheDir, "edited_video_${System.currentTimeMillis()}.mp4")

    mainHandler.post {
      try {
        val itemBuilder = MediaItem.Builder().setUri(uri)
        val startLong = startMs.toLong().coerceAtLeast(0L)
        val endLong = endMs.toLong()
        if (startLong > 0L || endLong > startLong) {
          val clipBuilder = MediaItem.ClippingConfiguration.Builder().setStartPositionMs(startLong)
          if (endLong > startLong) {
            clipBuilder.setEndPositionMs(endLong)
          }
          itemBuilder.setClippingConfiguration(clipBuilder.build())
        }

        val videoEffects = ArrayList<Effect>()
        val targetRatio: Float? = when (aspectRatio) {
          "9:16" -> 9f / 16f
          "1:1" -> 1f
          "16:9" -> 16f / 9f
          "4:3" -> 4f / 3f
          else -> null
        }
        if (targetRatio != null) {
          videoEffects.add(
            Presentation.createForAspectRatio(
              targetRatio,
              Presentation.LAYOUT_SCALE_TO_FIT_WITH_CROP
            )
          )
        }

        val editedItem = EditedMediaItem.Builder(itemBuilder.build())
          .setEffects(Effects(emptyList(), videoEffects))
          .build()

        val transformer = Transformer.Builder(context)
          .setVideoMimeType(MimeTypes.VIDEO_H264)
          .setAudioMimeType(MimeTypes.AUDIO_AAC)
          .addListener(object : Transformer.Listener {
            override fun onCompleted(composition: Composition, exportResult: ExportResult) {
              resolveOutput(outFile, originalSize, exportResult, promise)
            }

            override fun onError(
              composition: Composition,
              exportResult: ExportResult,
              exportException: ExportException
            ) {
              outFile.delete()
              promise.reject("VIDEO_EDIT_FAILED", exportException.message ?: "Video editing failed", exportException)
            }
          })
          .build()

        transformer.start(editedItem, outFile.absolutePath)
      } catch (error: Exception) {
        outFile.delete()
        promise.reject("VIDEO_EDIT_FAILED", error.message, error)
      }
    }
  }

  @ReactMethod
  fun mergeVideos(sourceUris: ReadableArray, promise: Promise) {
    if (sourceUris.size() < 2) {
      promise.reject("MERGE_INVALID", "Select at least 2 video clips to merge.")
      return
    }

    var totalOriginalSize = 0L
    val uris = ArrayList<Uri>()
    for (i in 0 until sourceUris.size()) {
      val s = sourceUris.getString(i) ?: continue
      totalOriginalSize += readFileSize(s)
      uris.add(parseSourceUri(s))
    }

    val outFile = File(context.cacheDir, "merged_video_${System.currentTimeMillis()}.mp4")

    mainHandler.post {
      try {
        val normalizeEffect = listOf<Effect>(Presentation.createForHeight(720))
        val items = uris.map { u ->
          EditedMediaItem.Builder(MediaItem.fromUri(u))
            .setEffects(Effects(emptyList(), normalizeEffect))
            .build()
        }

        val sequence = EditedMediaItemSequence.Builder(items).build()
        val composition = Composition.Builder(sequence).build()

        val transformer = Transformer.Builder(context)
          .setVideoMimeType(MimeTypes.VIDEO_H264)
          .setAudioMimeType(MimeTypes.AUDIO_AAC)
          .addListener(object : Transformer.Listener {
            override fun onCompleted(composition: Composition, exportResult: ExportResult) {
              resolveOutput(outFile, totalOriginalSize, exportResult, promise)
            }

            override fun onError(
              composition: Composition,
              exportResult: ExportResult,
              exportException: ExportException
            ) {
              outFile.delete()
              promise.reject("VIDEO_MERGE_FAILED", exportException.message ?: "Video merge failed", exportException)
            }
          })
          .build()

        transformer.start(composition, outFile.absolutePath)
      } catch (error: Exception) {
        outFile.delete()
        promise.reject("VIDEO_MERGE_FAILED", error.message, error)
      }
    }
  }

  private fun resolveOutput(
    outFile: File,
    originalSize: Long,
    exportResult: ExportResult,
    promise: Promise
  ) {
    val outSize = outFile.length()
    val map = Arguments.createMap().apply {
      putString("uri", Uri.fromFile(outFile).toString())
      putDouble("size", outSize.toDouble())
      putDouble("originalSize", (if (originalSize > 0L) originalSize else outSize).toDouble())
      putInt("width", exportResult.width.coerceAtLeast(0))
      putInt("height", exportResult.height.coerceAtLeast(0))
      putDouble("durationMs", exportResult.durationMs.coerceAtLeast(0L).toDouble())
    }
    promise.resolve(map)
  }

  private fun parseSourceUri(source: String): Uri {
    val parsed = Uri.parse(source)
    return if (parsed.scheme.isNullOrEmpty()) Uri.fromFile(File(source)) else parsed
  }

  private fun readFileSize(sourceUri: String): Long {
    return try {
      val uri = parseSourceUri(sourceUri)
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
