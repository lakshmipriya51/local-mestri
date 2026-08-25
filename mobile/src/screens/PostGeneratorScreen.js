import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { api } from '../api';

export default function PostGeneratorScreen() {
  const [note, setNote] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleGenerate = async () => {
    if (!note.trim()) {
      Alert.alert('Validation', 'Please enter a note to generate posts from.');
      return;
    }

    setLoading(true);
    setError(null);
    setPosts([]);
    setCopiedIndex(null);

    try {
      const data = await api.generatePosts(note.trim());
      const captions = data.posts || data.captions || data;
      if (Array.isArray(captions)) {
        setPosts(captions);
      } else {
        throw new Error('Unexpected response format');
      }
    } catch (e) {
      setError(e.message);
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text, index) => {
    await Clipboard.setStringAsync(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerSection}>
          <Ionicons name="megaphone" size={40} color="#f59e0b" />
          <Text style={styles.heading}>Post Generator</Text>
          <Text style={styles.subheading}>
            Describe your product, offer, or event and let AI craft social media
            captions for you.
          </Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.label}>Your Note</Text>
          <TextInput
            style={styles.textInput}
            value={note}
            onChangeText={setNote}
            placeholder="e.g. Fresh organic tomatoes available at ₹40/kg. Farm-to-table quality, limited stock."
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={[styles.generateBtn, loading && styles.generateBtnDisabled]}
          onPress={handleGenerate}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="sparkles" size={20} color="#fff" />
              <Text style={styles.generateBtnText}>Generate Posts</Text>
            </>
          )}
        </TouchableOpacity>

        {loading && (
          <View style={styles.loadingSection}>
            <ActivityIndicator size="large" color="#f59e0b" />
            <Text style={styles.loadingText}>AI is crafting your posts...</Text>
          </View>
        )}

        {error && !loading && (
          <View style={styles.errorSection}>
            <Ionicons name="alert-circle" size={24} color="#ef4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {posts.length > 0 && !loading && (
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>
                Generated Captions ({posts.length})
              </Text>
              <TouchableOpacity onPress={handleGenerate}>
                <Text style={styles.regenerateText}>Regenerate</Text>
              </TouchableOpacity>
            </View>

            {posts.map((post, index) => {
              const text =
                typeof post === 'string'
                  ? post
                  : post.caption || post.text || JSON.stringify(post);
              return (
                <View key={index} style={styles.captionCard}>
                  <View style={styles.captionBadge}>
                    <Text style={styles.captionBadgeText}>#{index + 1}</Text>
                  </View>
                  <Text style={styles.captionText}>{text}</Text>
                  <TouchableOpacity
                    style={[
                      styles.copyBtn,
                      copiedIndex === index && styles.copyBtnCopied,
                    ]}
                    onPress={() => handleCopy(text, index)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={
                        copiedIndex === index ? 'checkmark' : 'copy-outline'
                      }
                      size={18}
                      color={copiedIndex === index ? '#fff' : '#f59e0b'}
                    />
                    <Text
                      style={[
                        styles.copyBtnText,
                        copiedIndex === index && styles.copyBtnTextCopied,
                      ]}
                    >
                      {copiedIndex === index ? 'Copied!' : 'Copy to Clipboard'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {!loading && posts.length === 0 && !error && (
          <View style={styles.placeholder}>
            <Ionicons name="document-text-outline" size={48} color="#d1d5db" />
            <Text style={styles.placeholderText}>
              Your generated captions will appear here.
            </Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 8,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginTop: 12,
  },
  subheading: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  inputSection: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#111827',
    height: 120,
    lineHeight: 22,
  },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f59e0b',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#f59e0b',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  generateBtnDisabled: {
    opacity: 0.7,
  },
  generateBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  loadingSection: {
    alignItems: 'center',
    marginTop: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  errorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    padding: 14,
    marginTop: 20,
    gap: 10,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: '#ef4444',
  },
  resultsSection: {
    marginTop: 28,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  resultsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  regenerateText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f59e0b',
  },
  captionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  captionBadge: {
    backgroundColor: '#fef3c7',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 10,
  },
  captionBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#d97706',
  },
  captionText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
    marginBottom: 14,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#f59e0b',
    borderRadius: 10,
    paddingVertical: 10,
    gap: 6,
  },
  copyBtnCopied: {
    backgroundColor: '#22c55e',
    borderColor: '#22c55e',
  },
  copyBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f59e0b',
  },
  copyBtnTextCopied: {
    color: '#fff',
  },
  placeholder: {
    alignItems: 'center',
    marginTop: 40,
  },
  placeholderText: {
    marginTop: 12,
    fontSize: 14,
    color: '#9ca3af',
  },
});
