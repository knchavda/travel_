import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import apiClient from './api/client';


interface FaqApiItem {
  id: string;
  name: string;
  question: string;
  answer: string;
}


const FaqItem = ({ name, question, answer, index }: { name: string, question: string, answer: string, index: number }) => {
  const cleanAnswer = answer.replace(/<[^>]*>?/gm, '').replace(/ /g, ' ');

  return (
    <View style={styles.card}>
      <Text style={styles.questionText}>{`${index + 1}. ${question}`}</Text>
      <Text style={styles.answerText}>{cleanAnswer}</Text>
    </View>
  );
};


export default function FaqScreen() {

  const [faqData, setFaqData] = useState<FaqApiItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);


  const { langCode } = useSelector((state: RootState) => state.app);

  useEffect(() => {

    if (!langCode) return;

    const fetchFaqData = async () => {
      setIsLoading(true);

      console.log(` PAGE FETCH:  '${langCode}' `);
      try {
        const response = await apiClient.get(`/faq/${langCode}`);
        if (Array.isArray(response.data)) {

          console.log(` PAGE SUCCESS:  ${response.data.length}`);
          setFaqData(response.data);
        }
      } catch (error: any) {
        console.error(" PAGE ERROR: ", error.message);
        setFaqData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFaqData();
  }, [langCode]);


  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#0D276B" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.mainTitle}>Frequently Asked Questions</Text>

        {faqData.map((item, index) => (
          <FaqItem
            key={item.id}
            index={index}
            name={item.name}
            question={item.question}
            answer={item.answer}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
        backgroundColor: '#f5f3f3ff',
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0D276B',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  questionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0D276B',
    marginBottom: 10,
  },
  answerText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#555',
  },
});