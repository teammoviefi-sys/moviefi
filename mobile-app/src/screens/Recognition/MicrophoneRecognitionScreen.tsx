import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { api, RecognitionJob } from "../../services/api";

export const MicrophoneRecognitionScreen = () => {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const [isUploading, setIsUploading] = useState(false);
  const [job, setJob] = useState<RecognitionJob | null>(null);

  const handlePress = async () => {
    try {
      if (!recorderState.isRecording) {
        const permission = await AudioModule.requestRecordingPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            "Microphone permission needed",
            "Allow microphone access to record audio.",
          );
          return;
        }
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });
        await recorder.prepareToRecordAsync();
        recorder.record();
        setJob(null);
        return;
      }

      await recorder.stop();
      const uri = recorder.uri;
      if (!uri) {
        throw new Error("The recording was not saved. Please record again.");
      }
      const name =
        uri.split(/[\\/]/).pop() || `movie-fi-recording-${Date.now()}.m4a`;
      const type = name.toLowerCase().endsWith(".wav")
        ? "audio/wav"
        : "audio/mp4";
      setIsUploading(true);
      setJob(
        await api.recognizeAudio({
          uri,
          name,
          type,
          size: recorderState.fileSize,
        }),
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Audio recognition failed.";
      Alert.alert("Could not recognize audio", message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Audio Recognition</Text>
      <Text style={styles.description}>
        Record up to 100 MB of audio. Stop the recording to upload it and start
        recognition.
      </Text>
      <TouchableOpacity
        accessibilityRole="button"
        disabled={isUploading}
        onPress={handlePress}
        style={[
          styles.recordButton,
          recorderState.isRecording && styles.stopButton,
        ]}
      >
        <Text style={styles.recordButtonText}>
          {recorderState.isRecording ? "Stop and recognize" : "Start recording"}
        </Text>
      </TouchableOpacity>
      {recorderState.isRecording ? (
        <Text style={styles.status}>
          Recording {Math.floor(recorderState.durationMillis / 1000)} seconds
        </Text>
      ) : null}
      {isUploading ? (
        <View style={styles.progress}>
          <ActivityIndicator color="#00ff00" />
          <Text style={styles.status}>
            Uploading and starting recognitionâ€¦
          </Text>
        </View>
      ) : null}
      {job ? (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>Recognition {job.status}</Text>
          {job.recognizedMovie ? (
            <Text style={styles.status}>
              Match: {job.recognizedMovie.title}
            </Text>
          ) : null}
          {job.errorMessage ? (
            <Text style={styles.error}>{job.errorMessage}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#00ff00",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
  },
  description: {
    color: "#999",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 32,
  },
  recordButton: {
    width: "100%",
    maxWidth: 320,
    backgroundColor: "#00ff00",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  stopButton: { backgroundColor: "#d64a4a" },
  recordButtonText: { color: "#000", fontWeight: "700", fontSize: 16 },
  progress: { alignItems: "center", gap: 10, marginTop: 24 },
  status: { color: "#aaa", fontSize: 13, marginTop: 18, textAlign: "center" },
  result: { alignItems: "center", marginTop: 4 },
  resultTitle: {
    color: "#00ff00",
    fontSize: 17,
    fontWeight: "700",
    marginTop: 14,
  },
  error: { color: "#ff7777", fontSize: 14, textAlign: "center", marginTop: 10 },
});
