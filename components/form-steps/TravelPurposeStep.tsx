import apiClient from '@/app/api/client';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import EligibilityModal from './EligibilityModal';
import ErrorModal from './ErrorModal';

interface Option {
  id: string;
  label: string;
  icon: any;
}

interface ModalData {
  citizenship: string;
  maxLength: string;
  visaType: string;
}

type ErrorUrls = Record<string, string>;

export default function TravelPurposeStep({ onComplete, passportCountry1, allowedCountries, langCode }: {
  onComplete: () => void;
  passportCountry1: string | null;
  allowedCountries: string[];
  langCode: string;
}) {

  const [question, setQuestion] = useState('Select the reason for your trip');
  const [options, setOptions] = useState<Option[]>([]);
  const [submitText, setSubmitText] = useState('Submit');
  const [selectedOptionId, setSelectedOptionId] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [isModalVisible, setModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEligible, setIsEligible] = useState(false);

  const [successRedirectUrl, setSuccessRedirectUrl] = useState('');
  const [errorUrls, setErrorUrls] = useState<ErrorUrls | undefined>(undefined);
  const [modalData, setModalData] = useState<ModalData | undefined>(undefined);

  useEffect(() => {
    const fetchScreenText = async () => {
      if (!langCode) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const response = await apiClient.get(`/text/Screen 6/${langCode}`);
        const apiData = response.data;
        setQuestion(apiData.find((i: any) => i.reference === 'Ref 2')?.text || question);
        setSubmitText(apiData.find((i: any) => i.reference === 'Ref 6')?.text || submitText);
        const newOptions: Option[] = [
          { id: 'tourist', label: apiData.find((i: any) => i.reference === 'Ref 3')?.text, icon: require('../../assets/images/icon1.png') },
          { id: 'business', label: apiData.find((i: any) => i.reference === 'Ref 4')?.text, icon: require('../../assets/images/icon2.png') },
          { id: 'transit', label: apiData.find((i: any) => i.reference === 'Ref 5')?.text, icon: require('../../assets/images/icon3.png') },
        ].filter(opt => opt.label && opt.id) as Option[];
        setOptions(newOptions);
        if (newOptions.length > 0) {
          setSelectedOptionId(newOptions[0].id);
        }
      } catch (e) {

      } finally {
        setIsLoading(false);
      }
    };
    fetchScreenText();
  }, [langCode]);

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const eligibilityStatus = !!(passportCountry1 && allowedCountries.includes(passportCountry1));
    
    setIsEligible(eligibilityStatus);
    
    try {
      if (eligibilityStatus) {
        const response = await apiClient.get('/successurl');
        const url = response.data?.url || response.data;
        if (typeof url === 'string' && url.startsWith('http')) {
          setSuccessRedirectUrl(url);
        }
      } else {
        const response = await apiClient.get('/errorurl');
        setErrorUrls(response.data);
        setModalData({
          citizenship: passportCountry1 || 'Not Selected',
          maxLength: '180 Days',
          visaType: 'B1/B2 Visa'
        });
      }
    } catch (err) {
      console.error("API call failed:", err);

      if (!eligibilityStatus) {
        setModalData({
          citizenship: passportCountry1 || 'Not Selected',
          maxLength: '180 Days',
          visaType: 'B1/B2 Visa'
        });
      }
    } finally {
      setModalVisible(true);
      setIsSubmitting(false);
    }
  };

  const handleLearnMore = async () => {
    if (!successRedirectUrl) {
      Alert.alert("Information", "No further details available at the moment.");
      return;
    }
    const supported = await Linking.canOpenURL(successRedirectUrl);
    if (supported) {
      await Linking.openURL(successRedirectUrl);
    } else {
      Alert.alert(`Unable to open this URL: ${successRedirectUrl}`);
    }
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    onComplete();
  };

  if (isLoading) return <View style={[styles.container, { justifyContent: 'center' }]}><ActivityIndicator size="large" color="#0D276B" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.question}>{question}</Text>
      {options.map((option) => (
        <TouchableOpacity key={option.id} style={[styles.optionContainer, selectedOptionId === option.id && styles.selectedOption]} onPress={() => setSelectedOptionId(option.id)}>
          <Image source={option.icon} style={styles.iconImage} />
          <Text style={styles.optionLabel}>{option.label}</Text>
          <View style={[styles.radioCircle, selectedOptionId === option.id && styles.selectedRadioCircle]}>{selectedOptionId === option.id && <View style={styles.radioDot} />}</View>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={!selectedOptionId || isSubmitting}>
        {isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitButtonText}>{submitText}</Text>}
      </TouchableOpacity>

      {isModalVisible && (
        isEligible ? (
          <EligibilityModal
            visible={isModalVisible}
            onClose={handleCloseModal}
            onLearnMore={handleLearnMore}
          />
        ) : (
          <ErrorModal
            visible={isModalVisible}
            onClose={handleCloseModal}
            data={modalData}
            errorUrls={errorUrls}
            selectedOptionId={selectedOptionId}
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  question: { fontSize: 18, fontWeight: '600', marginBottom: 20, color: '#34495E' },
  optionContainer: { flexDirection: 'row', alignItems: 'center', padding: 20, borderWidth: 1.5, borderColor: '#EAEAEA', borderRadius: 12, marginBottom: 12, backgroundColor: '#FFFFFF' },
  selectedOption: { borderColor: '#7ED321' },
  iconImage: { width: 40, height: 40, resizeMode: 'contain', marginRight: 15 },
  optionLabel: { fontSize: 16, fontWeight: 'bold', color: '#2C3E50', flex: 1 },
  radioCircle: { height: 24, width: 24, borderRadius: 12, borderWidth: 2, borderColor: '#C0C0C0', alignItems: 'center', justifyContent: 'center', marginLeft: 15 },
  selectedRadioCircle: { borderColor: '#7ED321' },
  radioDot: { height: 12, width: 12, borderRadius: 6, backgroundColor: '#7ED321' },
  submitButton: { backgroundColor: '#7ED321', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  submitButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
});