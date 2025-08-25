import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import apiClient from './api/client';


interface PageData {
    title: string;
    content: string;
}


const stripHtmlTags = (htmlString: string): string => {
    if (!htmlString) return '';
    
    return htmlString.replace(/<[^>]*>?/gm, '');
};

export default function AboutUsScreen() {
    
    const [pageData, setPageData] = useState<PageData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    
    const { langCode } = useSelector((state: RootState) => state.app);
    const pageSlug = 'about-us'; 

    useEffect(() => {
        
        if (!langCode) return;

        const fetchPageContent = async () => {
            setIsLoading(true);

            console.log(`PAGE FETCH: '${pageSlug}' with lang '${langCode}'`);
            try {
                
                const response = await apiClient.get(`/page/${pageSlug}/${langCode}`);
                
                console.log(`PAGE SUCCESS. Title: "${response.data.title}"`);
                setPageData(response.data);

            } catch (error: any) {
                console.error(`PAGE ERROR for '${pageSlug}':`, error.message);
                setPageData(null); 
            } finally {
                setIsLoading(false); 
            }
        };

        fetchPageContent();
    }, [langCode]); 

    
    if (isLoading) {
        return (
            <SafeAreaView style={[styles.safeArea, styles.centerContent]}>
                <ActivityIndicator size="large" color="#0D276B" />
            </SafeAreaView>
        );
    }

    
    if (!pageData) {
        return (
            <SafeAreaView style={[styles.safeArea, styles.centerContent]}>
                <Text>Sorry, the content could not be loaded.</Text>
            </SafeAreaView>
        );
    }

    
    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.mainTitle}>{pageData.title}</Text>
                <View style={styles.card}>
                    <Text style={styles.bodyText}>
                        {stripHtmlTags(pageData.content)}
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f5f3f3ff',
    },
    centerContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        padding: 20,
    },
    mainTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#0D276B',
        marginBottom: 20,
        textAlign: 'center',
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 8,
        padding: 16,
        marginBottom: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
    },
    bodyText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#333',
    },
});