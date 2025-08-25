import apiClient from '@/app/api/client';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Picker from 'react-native-picker-select';

import All_countries from "../../json/countries.json";

// const STATIC_COUNTRIES = [
//   { label: 'Andorra', value: 'Andorra' },
//   { label: 'Australia', value: 'Australia' },
//   { label: 'Austria', value: 'Austria' },
//   { label: 'Belgium', value: 'Belgium' },
//   { label: 'Brunei', value: 'Brunei' },
//   { label: 'Chile', value: 'Chile' },
//   { label: 'Croatia', value: 'Croatia' },
//   { label: 'Czech Republic', value: 'Czech Republic' },
//   { label: 'Denmark', value: 'Denmark' },
//   { label: 'Estonia', value: 'Estonia' },
//   { label: 'Finland', value: 'Finland' },
//   { label: 'France', value: 'France' },
//   { label: 'Germany', value: 'Germany' },
//   { label: 'Greece', value: 'Greece' },
//   { label: 'Hungary', value: 'Hungary' },
//   { label: 'Iceland', value: 'Iceland' },
//   { label: 'Ireland', value: 'Ireland' },
//   { label: 'Israel', value: 'Israel' },
//   { label: 'Italy', value: 'Italy' },
//   { label: 'Japan', value: 'Japan' },
//   { label: 'Latvia', value: 'Latvia' },
//   { label: 'Liechtenstein', value: 'Liechtenstein' },
//   { label: 'Lithuania', value: 'Lithuania' },
//   { label: 'Luxembourg', value: 'Luxembourg' },
//   { label: 'Malta', value: 'Malta' },
//   { label: 'Monaco', value: 'Monaco' },
//   { label: 'Netherlands', value: 'Netherlands' },
//   { label: 'New Zealand', value: 'New Zealand' },
//   { label: 'Norway', value: 'Norway' },
//   { label: 'Poland', value: 'Poland' },
//   { label: 'Portugal', value: 'Portugal' },
//   { label: 'Qatar', value: 'Qatar' },
//   { label: 'San Marino', value: 'San Marino' },
//   { label: 'Singapore', value: 'Singapore' },
//   { label: 'Slovakia', value: 'Slovakia' },
//   { label: 'Slovenia', value: 'Slovenia' },
//   { label: 'South Korea', value: 'South Korea' },
//   { label: 'Spain', value: 'Spain' },
//   { label: 'Sweden', value: 'Sweden' },
//   { label: 'Switzerland', value: 'Switzerland' },
//   { label: 'Taiwan', value: 'Taiwan' },
//   { label: 'United Kingdom', value: 'United Kingdom' }
// ];

const STATIC_COUNTRIES = All_countries

export default function EstaEligibilityStep({ onPassportChange, initialPassport1, initialPassport2, langCode }: {
  onPassportChange: (data: { passportCountry1: string | null; passportCountry2: string | null }) => void;
  initialPassport1?: string | null;
  initialPassport2?: string | null;
  langCode: string;
}) {

  const [passportCountry1, setPassportCountry1] = useState<string | null>(initialPassport1 || null);
  const [passportCountry2, setPassportCountry2] = useState<string | null>(initialPassport2 || null);
  const [hasSecondPassport, setHasSecondPassport] = useState(!!initialPassport2);

  const [countryList] = useState<{ label: string; value: string }[]>(STATIC_COUNTRIES);

  const [label1, setLabel1] = useState('Which country issued your passport?');
  const [placeholderText, setPlaceholderText] = useState('Select country');
  const [checkboxLabel, setCheckboxLabel] = useState('I hold more than one passport');
  const [label2, setLabel2] = useState('Select your second country');

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [apiCountries, setApiCountries] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!langCode) {
        setIsLoading(false);
        return;
      };
      setIsLoading(true);
      setError(null);
      try {
        const [textResponse, countriesResponse] = await Promise.all([
          apiClient.get(`/text/Screen 5/${langCode}`),
          apiClient.get('/allowedcountries')
        ]);

        const textData = textResponse.data;
        setLabel1(textData.find((i: any) => i.reference === 'Ref 2')?.text || label1);
        setPlaceholderText(textData.find((i: any) => i.reference === 'Ref 3')?.text || placeholderText);
        setCheckboxLabel(textData.find((i: any) => i.reference === 'Ref 4')?.text || checkboxLabel);
        setLabel2(textData.find((i: any) => i.reference === 'Ref 5')?.text || label2);

        if (countriesResponse.data && Array.isArray(countriesResponse.data)) {
          setApiCountries(countriesResponse.data);
        }

      } catch (e) {
        setError("Could not verify countries from the server.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [langCode]);

  useEffect(() => {
    if (passportCountry1 && apiCountries.length > 0) {
      const isEligible = apiCountries.includes(passportCountry1);
      if (isEligible) {
        console.log(`MATCH FOUND: The selected country "${passportCountry1}" is in the API's allowed country list.`);
      } else {
        console.log(`NO MATCH: The selected country "${passportCountry1}" is NOT in the API's allowed country list.`);
      }
    }
  }, [passportCountry1, apiCountries]);


  const handlePassport1Change = (value: string | null) => {
    setPassportCountry1(value);
    onPassportChange({ passportCountry1: value, passportCountry2 });
  };

  const handlePassport2Change = (value: string | null) => {
    setPassportCountry2(value);
    onPassportChange({ passportCountry1, passportCountry2: value });
  };

  const toggleSecondPassport = () => {
    const newHasSecondPassport = !hasSecondPassport;
    setHasSecondPassport(newHasSecondPassport);
    if (!newHasSecondPassport) {
      setPassportCountry2(null);
      onPassportChange({ passportCountry1, passportCountry2: null });
    }
  };

  if (isLoading) return <View style={[styles.container, { justifyContent: 'center' }]}><ActivityIndicator size="large" color="#0D276B" /></View>;
  if (error) return <View style={[styles.container, { justifyContent: 'center' }]}><Text style={styles.label}>{error}</Text></View>;

  return (
    <View style={styles.container}>
      <Image source={require('../../assets/images/img4.png')} style={styles.image} />
      <Text style={styles.label}>{label1}</Text>
      <Picker onValueChange={handlePassport1Change} items={countryList} style={pickerSelectStyles} placeholder={{ label: placeholderText, value: null }} value={passportCountry1} />

      <TouchableOpacity style={styles.checkboxContainer} onPress={toggleSecondPassport}>
        <MaterialCommunityIcons name={hasSecondPassport ? 'checkbox-marked' : 'checkbox-blank-outline'} size={24} color={hasSecondPassport ? '#7ED321' : '#C0C0C0'} />
        <Text style={styles.checkboxLabel}>{checkboxLabel}</Text>
      </TouchableOpacity>

      {hasSecondPassport && (
        <>
          <Text style={styles.label}>{label2}</Text>
          <Picker onValueChange={handlePassport2Change} items={countryList} style={pickerSelectStyles} placeholder={{ label: placeholderText, value: null }} value={passportCountry2} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  image: { width: '100%', height: 180, borderRadius: 12, marginBottom: 25 },
  label: { fontSize: 16, fontWeight: '600', color: '#0D276B', marginBottom: 10, marginTop: 15 },
  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 25, marginBottom: 15 },
  checkboxLabel: { marginLeft: 10, color: '#0D276B', fontSize: 15, flex: 1 },
});

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: '#EAEAEA',
    borderRadius: 12,
    color: 'black',
    paddingRight: 30,
    backgroundColor: 'white',
  },
  inputAndroid: {
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: '#EAEAEA',
    borderRadius: 12,
    color: 'black',
    paddingRight: 30,
    backgroundColor: 'white',
  },
});