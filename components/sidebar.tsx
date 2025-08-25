import { Feather } from '@expo/vector-icons';
import { Href, usePathname, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Modal,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';

interface MenuItem {
    id: string;
    name: string;
    slug: string;
    title: string; 
}

interface SidebarProps {
    isVisible: boolean;
    onClose: () => void;
    menuItems: MenuItem[];
}

const DRAWER_WIDTH = 300;

const Sidebar = ({ isVisible, onClose, menuItems }: SidebarProps) => {
    const router = useRouter();
    const pathname = usePathname();
    const leftPosition = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

    useEffect(() => {
        Animated.timing(leftPosition, {
            toValue: isVisible ? 0 : -DRAWER_WIDTH,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [isVisible, leftPosition]);

    const handleMenuItemPress = (item: MenuItem) => {
        console.log("🚀 ~ handleMenuItemPress ~ item:", item)
        const path = (item.slug === 'home' || item.slug === '') ? '/' : `/${item.slug}`;
        router.push(path as Href);
        onClose();
    };

    const activeSlug = pathname === '/' ? 'home' : pathname.substring(1);
    console.log("🚀 ~ Sidebar ~ activeSlug:", activeSlug)

    return (
        <Modal
            animationType="none"
            transparent={true}
            visible={isVisible}
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.modalOverlay}>
                    <TouchableWithoutFeedback>
                        <Animated.View
                            style={[
                                styles.drawerContainer,
                                { transform: [{ translateX: leftPosition }] },
                            ]}
                        >
                            <SafeAreaView style={{ flex: 1 }}>
                                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                                    <Feather name="x" size={32} color="white" />
                                </TouchableOpacity>
                                <View style={styles.menuList}>
                                    {menuItems.map((item) => (
                                        <TouchableOpacity
                                            key={item.id}
                                            style={[
                                                styles.menuItem,
                                                item.slug === activeSlug && styles.activeMenuItem,
                                            ]}
                                            onPress={() => handleMenuItemPress(item)}
                                        >
                                            <Text style={styles.menuItemText}>{item.name}</Text>
                                            
                                            <Feather name="chevron-right" size={24} color="#A9A9A9" />
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </SafeAreaView>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    drawerContainer: {
        width: DRAWER_WIDTH,
        height: '100%',
        backgroundColor: '#0D276B',
    },
    closeButton: {
        padding: 15,
        alignSelf: 'flex-start',
        marginTop: 10,
        marginLeft: 5,
    },
    menuList: {
        marginTop: 20,
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 18,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    activeMenuItem: {
        backgroundColor: '#004A9C',
    },
    menuItemText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '500',
    },
});

export default Sidebar;