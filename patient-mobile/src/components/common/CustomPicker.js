import React from 'react';
import { Modal, View, Text, ScrollView, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';

export default function CustomPicker({ visible, title, options, onSelect, onClose }) {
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
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, width: '80%', maxHeight: '60%', padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#083b66', marginBottom: 16, textAlign: 'center' }}>
              {title}
            </Text>
            <ScrollView style={{ flexGrow: 0 }}>
              {options.map((opt, idx) => (
                <TouchableOpacity 
                  key={idx} 
                  style={{ paddingVertical: 14, borderBottomWidth: idx === options.length - 1 ? 0 : 1, borderBottomColor: '#F1F5F9' }}
                  onPress={() => {
                    onSelect(opt);
                    onClose();
                  }}
                >
                  <Text style={{ fontSize: 15, color: '#475569', textAlign: 'center' }}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableWithoutFeedback>
      </TouchableOpacity>
    </Modal>
  );
}
