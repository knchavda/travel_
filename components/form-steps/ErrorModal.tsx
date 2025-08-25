import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Alert, Linking, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ModalData {
    citizenship: string;
    maxLength: string;
    visaType: string;
}

interface ErrorModalProps {
    visible: boolean;
    onClose: () => void;
    data?: ModalData;
    errorUrls?: Record<string, string>;
    selectedOptionId:string;
}

const optionDetails: { [key: string]: { icon: keyof typeof Feather.glyphMap, displayName: string } } = {
    tourist: { icon: 'camera', displayName: 'Tourist' },
    business: { icon: 'briefcase', displayName: 'Business' },
    transit: { icon: 'send', displayName: 'Transit' },
};

const benefits = [
    'Access to the United States for travel and exploration.',
    'Experience tourism and leisure in iconic locations.',
    'Business opportunities for conferences and meetings.',
];

export default function ErrorModal({ visible, onClose, data, errorUrls,selectedOptionId }: ErrorModalProps) {
    const handleLinkPress = async (url: string | undefined) => {
        if (!url) {
            Alert.alert("Error", "URL not found.");
            return;
        }
        const supported = await Linking.canOpenURL(url);
        if (supported) {
            await Linking.openURL(url);
            onClose();
        } else {
            Alert.alert("Error", `Unable to open this URL: ${url}`);
        }
    };
    const url = errorUrls?.[selectedOptionId];
    return (
        <Modal animationType="fade" transparent={true} visible={visible} onRequestClose={onClose}>
            <View style={styles.centeredView}>
                <View style={styles.modalView}>

                    <View style={styles.header}>
                        <View style={styles.iconContainer}>
                            <Feather name="x" size={22} color="#D32F2F" />
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Feather name="x" size={24} color="#888" />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.modalTitle}>You are not eligible for ESTA</Text>
                    <Text style={styles.subtitle}>Apply for Tourist Visa to Visit United States</Text>

                    <View style={styles.infoContainer}>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Citizenship</Text>
                            <Text style={styles.infoValue}>{data?.citizenship?.toUpperCase() || 'N/A'}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Max Length of Stay</Text>
                            <Text style={styles.infoValue}>{data?.maxLength || '180 Days'}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Recommended Visa Type</Text>
                            <Text style={styles.infoValue}>{data?.visaType || 'B1/B2 Visa'}</Text>
                        </View>
                    </View>

                    <View style={styles.benefitsContainer}>
                        <Text style={styles.benefitsTitle}>Benefits of United States Visitor Visa</Text>
                        {benefits.map((benefit, index) => (
                            <View key={index} style={styles.benefitItem}>
                                <Text style={styles.benefitText}><Text style={styles.bulletPoint}>• </Text>{benefit}</Text>
                            </View>
                        ))}
                    </View>

                    {/* {availableOptions.length > 0 && (
                        <View style={styles.linksSection}>
                            <Text style={styles.benefitsTitle}>Learn More About Your Options:</Text>
                            <View style={styles.linksRow}>
                                {availableOptions.map(key => {
                                    const details = optionDetails[key];
                                    const url = errorUrls?.[key];
                                    if (!details) return null;
                                    return (
                                        <TouchableOpacity key={key} style={styles.linkButton} onPress={() => handleLinkPress(url)}>
                                            <Feather name={details.icon} size={20} style={styles.linkButtonIcon} />
                                            <Text style={styles.linkButtonText}>{details.displayName}</Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    )} */}

                    <TouchableOpacity style={styles.learnMoreButton} onPress={()=>handleLinkPress(url)} >
                        <Text style={styles.learnMoreButtonText}>Learn more</Text>
                    </TouchableOpacity>

                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    centeredView: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)' },
    modalView: { width: '90%', maxWidth: 380, backgroundColor: 'white', borderRadius: 16, paddingVertical: 15, paddingHorizontal: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 },
    header: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    iconContainer: { width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFEBEE', },
    closeButton: { padding: 5 },
    modalTitle: { alignSelf: 'flex-start', fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 2 },
    subtitle: { alignSelf: 'flex-start', fontSize: 14, color: '#666', marginBottom: 12 },
    infoContainer: { width: '100%', backgroundColor: '#F9F9F9', borderRadius: 8, paddingHorizontal: 12, marginBottom: 12 },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#EEE' },
    infoLabel: { color: '#888', fontSize: 13 },
    infoValue: { color: '#333', fontSize: 13, fontWeight: '600' },
    benefitsContainer: { width: '100%', marginBottom: 15 },
    benefitsTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 10, color: '#333' },
    benefitItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 5 },
    bulletPoint: { fontSize: 13, color: '#555' },
    benefitText: { flex: 1, fontSize: 13, color: '#555', lineHeight: 18 },

    linksSection: {
        width: '100%',
        marginBottom: 10,
    },

    linksRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
        gap: 15,
    },
    linkButton: {
        alignItems: 'center',
        backgroundColor: '#F0F4F8',
        borderRadius: 10,
        paddingVertical: 12,
        flex: 1,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    linkButtonIcon: {
        color: '#0D276B',
        marginBottom: 6,
    },
    linkButtonText: {
        color: '#2C3E50',
        fontWeight: '600',
        fontSize: 13,
    },
    learnMoreButton: {
        backgroundColor: '#7ED321',
        borderRadius: 12,
        paddingVertical: 16,
        width: '100%',
        alignItems: 'center',
    },
    learnMoreButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },


});