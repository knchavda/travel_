import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from 'react-native';
import RenderHTML from 'react-native-render-html';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import apiClient from './api/client';

interface PageData {
    title: string;
    content: string;
}

export default function PrivacyPolicy() {
    const { width } = useWindowDimensions();
    const [pageData, setPageData] = useState<PageData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const { langCode } = useSelector((state: RootState) => state.app);
    const pageSlug = 'privacy-policy';

    useEffect(() => {
        if (!langCode) return;

        const fetchPageContent = async () => {
            setIsLoading(true);
            try {
                const response = await apiClient.get<PageData>(
                    `/page/${pageSlug}/${langCode}`
                );
                setPageData(response.data);
            } catch (error: any) {
                console.error(`PAGE ERROR: '${pageSlug}'`, error.message);
                setPageData(null);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPageContent();
    }, [langCode]);


    const tagsStyles = {

        body: styles.bodyText,

        p: styles.paragraph,

        h2: styles.heading,
        h3: styles.heading,

        a: styles.link,

        ul: styles.list,

        strong: styles.strong,
        b: styles.strong,
    };

    if (isLoading) {
        return (
            <SafeAreaView
                style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}
            >
                <ActivityIndicator size="large" color="#0D276B" />
            </SafeAreaView>
        );
    }

    if (!pageData) {
        return (
            <SafeAreaView
                style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}
            >
                <Text>Sorry, the content could not be loaded.</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.mainTitle}>{pageData.title}</Text>
                <View style={styles.card}>
                    <RenderHTML
                        contentWidth={width}
                        source={{ html: pageData.content.replace(/ /g, ' ') }}
                        tagsStyles={tagsStyles}
                    />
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
    container: {
        padding: 20,
        paddingBottom: 40,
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
        paddingHorizontal: 16,
        paddingVertical: 8,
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
    paragraph: {
        marginBottom: 15,
    },
    heading: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0D276B',
        marginTop: 10,
        marginBottom: 10,
    },
    link: {
        color: '#007AFF',
        textDecorationLine: 'underline',
    },
    list: {
        marginVertical: 10,
        paddingLeft: 20,
    },
    strong: {
        fontWeight: 'bold',
        color: '#000'
    }
});