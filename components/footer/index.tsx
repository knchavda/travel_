import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

export default function Footer() {
    return (
        <View style={styles.disclaimerContainer}>
            <Image source={require('../../assets/images/logo.png')} style={styles.disclaimerLogo} />
            <Text style={styles.disclaimerText}>
                This app is NOT affiliated with any United States governmental agency. Our platform checks your eligibility and redirects you to a professional third party service that will provide step-by-step assistance to ensure applications are complete and accurate. Our service and fees are optional. Applicants can apply directly at esta.cbp.dhs.gov
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    disclaimerContainer: {
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#F4F6F8', 
        borderTopWidth: 1,
        borderTopColor: '#EAEAEA',
    },
    disclaimerLogo: {
        width: "90%",
        height: 50,
        resizeMode: 'contain',
        marginBottom: 10,
    },
    disclaimerText: {
        fontSize: 12,
        color: 'grey',
        textAlign: 'center',
        lineHeight: 18,
    },
});