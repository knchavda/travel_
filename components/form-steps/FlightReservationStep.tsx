import apiClient from '@/app/api/client';
import { RootState } from '@/store';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

interface Option { id: string; label: string; sublabel: string; }

export default function FlightReservationStep() {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<Option[]>([]);
  const [selectedOptionId, setSelectedOptionId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { langCode } = useSelector((state: RootState) => state.app);

  useEffect(() => {
    if (!langCode) return;
    const fetchScreenText = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClient.get(`/text/Screen 3/${langCode}`);
        const apiData = response.data;
        const questionText = apiData.find((item: any) => item.reference === 'Ref 2')?.text || '';
        const newOptions: Option[] = [
          { id: 'yes', label: apiData.find((i: any) => i.reference === 'Ref 3')?.text, sublabel: apiData.find((i: any) => i.reference === 'Ref 4')?.text },
          { id: 'no', label: apiData.find((i: any) => i.reference === 'Ref 5')?.text, sublabel: apiData.find((i: any) => i.reference === 'Ref 6')?.text },
        ].filter(opt => opt.label && opt.sublabel) as Option[];
        
        setQuestion(questionText);
        setOptions(newOptions);
        if (newOptions.length > 0) setSelectedOptionId(newOptions[0].id);
      } catch (e) {
        setError("Content could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchScreenText();
  }, [langCode]);
  
  if (isLoading) return <View style={[styles.container, {justifyContent: 'center'}]}><ActivityIndicator size="large" color="#0D276B" /></View>;
  if (error) return <View style={[styles.container, {justifyContent: 'center'}]}><Text style={styles.question}>{error}</Text></View>;
  
  return (
    <View style={styles.container}>
      <Image source={require('../../assets/images/img2.png')} style={styles.image} />
      <Text style={styles.question}>{question || 'Have you booked your flight?'}</Text>
      {options.map((option) => (
        <TouchableOpacity key={option.id} style={[styles.optionContainer, selectedOptionId === option.id && styles.selectedOption]} onPress={() => setSelectedOptionId(option.id)}>
          <View style={[styles.radioCircle, selectedOptionId === option.id && styles.selectedRadioCircle]}>{selectedOptionId === option.id && <View style={styles.radioDot} />}</View>
          <View style={styles.textContainer}><Text style={styles.optionLabel}>{option.label}</Text><Text style={styles.optionSublabel}>{option.sublabel}</Text></View>
        </TouchableOpacity>
      ))}
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1 },
  image: { width: '100%', height: 180, borderRadius: 12, marginBottom: 25 },
  question: { fontSize: 18, fontWeight: '600', marginBottom: 20, color: '#0D276B' },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#EAEAEA',
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  selectedOption: { borderColor: '#7ED321' },
  radioCircle: {
    height: 22,
    width: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#C0C0C0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  selectedRadioCircle: { borderColor: '#7ED321' },
  radioDot: { height: 12, width: 12, borderRadius: 6, backgroundColor: '#7ED321' },
  textContainer: { flexDirection: 'column' },
  optionLabel: { fontSize: 16, fontWeight: 'bold', color: '#0D276B' },
  optionSublabel: { fontSize: 14, color: 'grey', marginTop: 2 },
});