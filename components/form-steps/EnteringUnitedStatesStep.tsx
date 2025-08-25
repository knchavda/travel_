import apiClient from '@/app/api/client';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface EnteringUnitedStatesStepProps {
  onOptionChange: (optionRef: string) => void;
  initialOptionRef: string;
  onValidationChange: (isValid: boolean) => void;
  langCode: string;
}

interface ScreenText {
  [key: string]: string;
}

export default function EnteringUnitedStatesStep({
  onOptionChange,
  initialOptionRef,
  onValidationChange,
  langCode
}: EnteringUnitedStatesStepProps) {

  const [screenText, setScreenText] = useState<ScreenText>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!langCode) return;

    const fetchScreenText = async () => {
      setIsLoading(true);
      setError(null);
      const screenName = 'Screen 2';

      try {
        const response = await apiClient.get(`/text/${screenName}/${langCode}`);
        if (response.data) {
          const textMap = response.data.reduce((acc: ScreenText, item: any) => {
            acc[item.reference] = item.text;
            return acc;
          }, {});
          setScreenText(textMap);
        } else {
          throw new Error('No data received from API');
        }
      } catch (e: any) {
        setError("Content could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchScreenText();
  }, [langCode]);

  useEffect(() => {
    onValidationChange(!!initialOptionRef);
  }, [initialOptionRef, onValidationChange]);

  const handleSelect = (optionRef: string) => {
    onOptionChange(optionRef);
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#0D276B" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.question}>{error}</Text>
      </View>
    );
  }

  const dynamicOptions = [
    { ref: 'Ref 3', text: screenText['Ref 3'] },
    { ref: 'Ref 4', text: screenText['Ref 4'] },
    { ref: 'Ref 5', text: screenText['Ref 5'] }
  ].filter(option => !!option.text);

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/img1.png')}
        style={styles.image}
      />
      <Text style={styles.question}>
        {screenText['Ref 2'] || ''}
      </Text>
      {dynamicOptions.map((option) => (
        <TouchableOpacity
          key={option.ref}
          style={[
            styles.optionContainer,
            initialOptionRef === option.ref && styles.selectedOption,
          ]}
          onPress={() => handleSelect(option.ref)}
        >
          <View style={[
            styles.radioCircle,
            initialOptionRef === option.ref && styles.selectedRadioCircle
          ]}>
            {initialOptionRef === option.ref && <View style={styles.radioDot} />}
          </View>
          <Text style={styles.optionText}>{option.text}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginBottom: 25,
  },
  question: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    color: '#0D276B',
  },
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
  selectedOption: {
    borderColor: '#7ED321',
  },
  radioCircle: {
    height: 22,
    width: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#C0C0C0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedRadioCircle: {
    borderColor: '#7ED321',
  },
  radioDot: {
    height: 12,
    width: 12,
    borderRadius: 6,
    backgroundColor: '#7ED321',
  },
  optionText: {
    fontSize: 16,
    color: '#0D276B',
  },
});