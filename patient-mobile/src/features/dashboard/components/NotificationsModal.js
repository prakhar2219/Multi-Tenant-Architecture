import React from 'react';
import { 
  Modal, 
  SafeAreaView, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';

export default function NotificationsModal({ 
  visible, 
  onClose, 
  notifications = [], 
  selectedNotificationFilter = 'All',
  setSelectedNotificationFilter,
  onMarkRead, 
  handleMarkAllNotificationsRead,
  onOpenPreferences,
  formatNotificationTime,
  getNotificationGroupHeader
}) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        {/* Premium Header with Green Leaf Decorations */}
        <View style={{ position: 'relative', minHeight: 65, paddingHorizontal: 16, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', backgroundColor: '#FFFFFF' }}>
          <View style={{ position: 'absolute', right: -10, top: -10, opacity: 0.15, flexDirection: 'row', pointerEvents: 'none' }}>
            <MaterialCommunityIcons name="leaf" size={60} color="#00a896" />
            <MaterialCommunityIcons name="leaf" size={40} color="#00a896" style={{ marginTop: 20, marginLeft: -15, transform: [{ rotate: '45deg' }] }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={onClose} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}>
                <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
              </TouchableOpacity>
              <View>
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Notifications</Text>
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Stay updated with your health and appointments</Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={onOpenPreferences} 
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}
            >
              <MaterialCommunityIcons name="cog-outline" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter Pills scroll-row */}
        <View style={{ backgroundColor: '#FFFFFF', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
          >
            {[
              { label: 'All', value: 'All', icon: 'bell' },
              { label: 'Appointments', value: 'Appointment', icon: 'calendar-plus' },
              { label: 'Payments', value: 'Payment', icon: 'credit-card-outline' },
              { label: 'Reminders', value: 'Exercise', icon: 'bell-outline' },
              { label: 'System', value: 'System', icon: 'cog-outline' }
            ].map((f) => {
              const isSelected = selectedNotificationFilter === f.value;
              const count = f.value === 'All' ? notifications.length : notifications.filter(n => n.type === f.value).length;
              return (
                <TouchableOpacity
                  key={f.value}
                  onPress={() => setSelectedNotificationFilter(f.value)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: isSelected ? '#E6F7F5' : '#FFFFFF',
                    borderColor: isSelected ? '#00a896' : '#E2E8F0',
                    borderWidth: 1,
                    borderRadius: 20,
                    paddingVertical: 8,
                    paddingHorizontal: 14,
                    position: 'relative',
                    marginRight: 6
                  }}
                >
                  <MaterialCommunityIcons 
                    name={f.icon} 
                    size={16} 
                    color={isSelected ? '#00a896' : '#64748B'} 
                    style={{ marginRight: 6 }} 
                  />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: isSelected ? '#00a896' : '#64748B' }}>
                    {f.label}
                  </Text>
                  {count > 0 && (
                    <View style={{
                      position: 'absolute',
                      top: -6,
                      right: -6,
                      backgroundColor: '#00a896',
                      borderRadius: 9,
                      minWidth: 18,
                      height: 18,
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingHorizontal: 4,
                      borderWidth: 1.5,
                      borderColor: '#FFFFFF'
                    }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 9, fontWeight: '800' }}>{count}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* List of Notifications */}
        <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16, backgroundColor: '#F8FAFC' }}>
          {(() => {
            const filteredNotifications = notifications.filter(n => {
              if (selectedNotificationFilter === 'All') return true;
              return n.type === selectedNotificationFilter;
            });

            if (filteredNotifications.length === 0) {
              return (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 }}>
                  <MaterialCommunityIcons name="bell-off-outline" size={48} color="#94A3B8" />
                  <Text style={{ fontSize: 14, color: '#64748B', marginTop: 8 }}>No notifications found.</Text>
                </View>
              );
            }

            // Group notifications by date header (e.g., Today, Yesterday, Date)
            const grouped = {};
            filteredNotifications.forEach(item => {
              const header = getNotificationGroupHeader(item.createdAt);
              if (!grouped[header]) {
                grouped[header] = [];
              }
              grouped[header].push(item);
            });

            return Object.keys(grouped).map(groupName => {
              const items = grouped[groupName];
              return (
                <View key={groupName} style={{ marginBottom: 20 }}>
                  {/* Group Date Header */}
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', marginBottom: 10, paddingLeft: 4 }}>
                    {groupName}
                  </Text>

                  {items.map(item => {
                    const isUnread = item.status !== 'Read';
                    let iconName = 'bell-outline';
                    let iconColor = '#00a896';
                    let iconBg = '#E6F7F5';
                    let cardTitle = 'Notification';

                    if (item.type === 'Appointment') {
                      iconName = 'calendar-clock';
                      iconColor = '#005af0';
                      iconBg = '#E8F0FE';
                      cardTitle = 'Appointment Update';
                      const msgLower = (item.message || '').toLowerCase();
                      if (msgLower.includes('rescheduled')) {
                        cardTitle = 'Appointment Rescheduled';
                      } else if (msgLower.includes('declined') || msgLower.includes('rejected') || msgLower.includes('could not be confirmed')) {
                        cardTitle = 'Appointment Rejected';
                      } else if (msgLower.includes('confirmed') || msgLower.includes('approved')) {
                        cardTitle = 'Appointment Approved';
                      }
                    } else if (item.type === 'Session') {
                      iconName = 'check-circle-outline';
                      iconColor = '#137333';
                      iconBg = '#E6F4EA';
                      cardTitle = 'Session Completed';
                    } else if (item.type === 'Exercise') {
                      iconName = 'run';
                      iconColor = '#6B21A8';
                      iconBg = '#F3E8FF';
                      cardTitle = 'Exercise Logged';
                    } else if (item.type === 'Payment') {
                      iconName = 'credit-card-outline';
                      iconColor = '#ea8100';
                      iconBg = '#FFF3E0';
                      cardTitle = 'Payment Activity';
                    } else if (item.type === 'System') {
                      iconName = 'bell-badge-outline';
                      iconColor = '#00a896';
                      iconBg = '#E6F7F5';
                      cardTitle = 'System Update';
                    }

                    return (
                      <View key={item._id} style={{ marginBottom: 10 }}>
                        <TouchableOpacity
                          style={{ 
                            flexDirection: 'row', 
                            alignItems: 'center', 
                            backgroundColor: isUnread ? '#FFFFFF' : '#F1F5F9', 
                            padding: 14, 
                            borderRadius: 16,
                            borderWidth: 1,
                            borderColor: isUnread ? '#CEEAD6' : '#E2E8F0',
                            shadowColor: '#0F172A',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.03,
                            shadowRadius: 3,
                            elevation: 1,
                          }}
                          onPress={() => {
                            if (isUnread && onMarkRead) {
                              onMarkRead(item._id);
                            }
                          }}
                        >
                          {/* Icon wrapper */}
                          <View style={{ 
                            width: 44, 
                            height: 44, 
                            borderRadius: 22, 
                            backgroundColor: iconBg, 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            marginRight: 14 
                          }}>
                            <MaterialCommunityIcons name={iconName} size={20} color={iconColor} />
                          </View>

                          {/* Text content block */}
                          <View style={{ flex: 1 }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <Text style={{ 
                                fontSize: 13, 
                                fontWeight: '700', 
                                color: Colors.primaryDark,
                                flex: 1,
                                marginRight: 8
                              }}>
                                {cardTitle}
                              </Text>
                              <Text style={{ fontSize: 10, color: Colors.borderLight }}>
                                {formatNotificationTime(item.createdAt)}
                              </Text>
                            </View>
                            <Text style={{ fontSize: 11, color: Colors.textSecondary, marginTop: 4, lineHeight: 15 }}>
                              {item.message}
                            </Text>
                          </View>

                          {/* Right Side Unread dot */}
                          <View style={{ width: 16, alignItems: 'center', justifyContent: 'center', marginLeft: 8 }}>
                            <View style={{ 
                              width: 6, 
                              height: 6, 
                              borderRadius: 3, 
                              backgroundColor: isUnread ? Colors.primary : '#CBD5E1' 
                            }} />
                          </View>
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              );
            });
          })()}

          {/* Bottom banner for Preferences */}
          <TouchableOpacity
            onPress={onOpenPreferences}
            style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              backgroundColor: '#F8FAFC', 
              padding: 14, 
              borderRadius: 16, 
              borderWidth: 1,
              borderColor: '#E2E8F0',
              marginTop: 20,
              marginBottom: 30
            }}
          >
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
              <MaterialCommunityIcons name="bell-outline" size={20} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primaryDark }}>Notification Preferences</Text>
              <Text style={{ fontSize: 10, color: Colors.textSecondary, marginTop: 2 }}>
                Manage what notifications you receive and how you want to be notified.
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={18} color={Colors.borderLight} />
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
