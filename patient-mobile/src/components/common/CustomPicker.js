import React, { useState, useEffect } from 'react';
import { Modal, View, Text, ScrollView, TouchableOpacity, TouchableWithoutFeedback, TextInput } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function CustomPicker({ visible, title, options, onSelect, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');

  // Reset search when modal opens or closes
  useEffect(() => {
    if (!visible) {
      setSearchQuery('');
    }
  }, [visible]);

  const filteredOptions = options.filter(opt =>
    opt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableWithoutFeedback>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, width: '85%', maxHeight: '70%', padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#083b66', marginBottom: 12, textAlign: 'center' }}>
              {title}
            </Text>

            {/* Premium Search Input Box */}
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#F8FAFC', paddingHorizontal: 10, height: 44, marginBottom: 14 }}>
              <MaterialCommunityIcons name="magnify" size={20} color="#00a896" style={{ marginRight: 6 }} />
              <TextInput
                style={{ flex: 1, height: '100%', fontSize: 14, color: '#0F172A', paddingVertical: 0 }}
                placeholder="Search..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <MaterialCommunityIcons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView style={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt, idx) => (
                  <TouchableOpacity 
                    key={idx} 
                    style={{ paddingVertical: 14, borderBottomWidth: idx === filteredOptions.length - 1 ? 0 : 1, borderBottomColor: '#F1F5F9' }}
                    onPress={() => {
                      onSelect(opt);
                      onClose();
                    }}
                  >
                    <Text style={{ fontSize: 15, color: '#475569', textAlign: 'center' }}>{opt}</Text>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                  <Text style={{ fontSize: 14, color: '#94A3B8', fontStyle: 'italic' }}>No matches found</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </TouchableWithoutFeedback>
      </TouchableOpacity>
    </Modal>
  );
}
