import { Href, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import apiClient from '@/app/api/client';
import CircularProgress from '@/components/CircularProgress';
import AccommodationStep from '@/components/form-steps/AccommodationStep';
import EnteringUnitedStatesStep from '@/components/form-steps/EnteringUnitedStatesStep';
import EstaEligibilityStep from '@/components/form-steps/EstaEligibilityStep';
import FlightReservationStep from '@/components/form-steps/FlightReservationStep';
import TravelDatesStep from '@/components/form-steps/TravelDatesStep';
import TravelPurposeStep from '@/components/form-steps/TravelPurposeStep';

const STEP_COMPONENTS = [
  TravelDatesStep,
  EnteringUnitedStatesStep,
  FlightReservationStep,
  AccommodationStep,
  EstaEligibilityStep,
  TravelPurposeStep,
];

const DEFAULT_LANG_CODE = 'en';


const BY_AIR_REF = 'Ref 5';

export default function FormScreen() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);

  const [passportInfo, setPassportInfo] = useState<{
    passportCountry1: string | null;
    passportCountry2: string | null;
  }>({ passportCountry1: null, passportCountry2: null });


  const [enteringUSSelectionRef, setEnteringUSSelectionRef] = useState(BY_AIR_REF);

  const [allowedCountries, setAllowedCountries] = useState<string[]>([]);
  const [langCode, setLangCode] = useState(DEFAULT_LANG_CODE);
  const [steps, setSteps] = useState<{ title: string; component: React.FC<any> }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nextButtonText, setNextButtonText] = useState('Next Step');
  const [prevButtonText, setPrevButtonText] = useState('Previous');
  const [isStepValid, setIsStepValid] = useState(false);

  useEffect(() => {
    const initializeData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const countriesResponse = await apiClient.get('/allowedcountries');
        setAllowedCountries(countriesResponse.data || []);

        const promises = STEP_COMPONENTS.map((_, index) =>
          apiClient.get(`/text/Screen ${index + 1}/${langCode}`)
        );
        const responses = await Promise.all(promises);
        const newSteps = responses.map((response, index) => {
          const apiData = response.data;
          const title = apiData.find((item: any) => item.reference === 'Ref 1')?.text || `Step ${index + 1}`;
          return { title, component: STEP_COMPONENTS[index] };
        });

        setSteps(newSteps);

        const screen1Data = responses[0].data;
        const nextText = screen1Data.find((item: any) => item.reference === 'Ref 3')?.text || 'Next Step';
        setNextButtonText(nextText);

      } catch (e) {
        console.error("Failed to load form data:", e);
        setError("Form could not be loaded. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    initializeData();
  }, [langCode]);

  useEffect(() => {
    if (currentStep === 1) {
      setIsStepValid(!!enteringUSSelectionRef);
    } else if (currentStep === 4) {
      setIsStepValid(!!passportInfo.passportCountry1);
    } else {
      setIsStepValid(true);
    }
  }, [currentStep, passportInfo, enteringUSSelectionRef]);

  const handleNext = () => {

    if (currentStep === 1) {
      if (enteringUSSelectionRef === BY_AIR_REF) {
        setCurrentStep(2);
      } else {
        setCurrentStep(3);
      }
    } else if (currentStep < steps.length - 1) {

      if (currentStep === 2 && enteringUSSelectionRef !== BY_AIR_REF) {
        setCurrentStep(4);
      } else {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrevious = () => {

    if (currentStep === 3 && enteringUSSelectionRef !== BY_AIR_REF) {
      setCurrentStep(1);
    } else if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFormCompletion = () => {
    router.push('/' as Href);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#0D276B" />
      </SafeAreaView>
    );
  }

  if (error || steps.length === 0) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text>{error || 'An unexpected error occurred.'}</Text>
      </SafeAreaView>
    );
  }

  const ActiveStepComponent = steps[currentStep].component;
  const progressValue = (currentStep + 1) / steps.length;
  const isLastStep = currentStep === steps.length - 1;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          <View style={styles.progressHeader}>
            <CircularProgress size={45} strokeWidth={4} progress={progressValue}>
              <Text style={styles.progressText}>
                {currentStep + 1} of {steps.length}
              </Text>
            </CircularProgress>
            <Text style={styles.stepTitle}>{steps[currentStep].title}</Text>
          </View>

          <ActiveStepComponent
            langCode={langCode}
            onValidationChange={setIsStepValid}


            {...(currentStep === 1 && {
              onOptionChange: setEnteringUSSelectionRef,
              initialOptionRef: enteringUSSelectionRef,
            })}

            {...(currentStep === 4 && {
              onPassportChange: setPassportInfo,
              initialPassport1: passportInfo.passportCountry1,
              initialPassport2: passportInfo.passportCountry2,
            })}

            {...(isLastStep && {
              onComplete: handleFormCompletion,
              passportCountry1: passportInfo.passportCountry1,
              allowedCountries: allowedCountries,
            })}
          />

          {!isLastStep && (
            <View style={styles.buttonContainer}>
              {currentStep > 0 && (
                <TouchableOpacity style={styles.prevButton} onPress={handlePrevious}>
                  <Text style={styles.prevButtonText}>{prevButtonText}</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.nextButton, !isStepValid && styles.disabledButton]}
                onPress={handleNext}
                disabled={!isStepValid}>
                <Text style={styles.nextButtonText}>{nextButtonText}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: 'rgba(244, 246, 248, 0.50)' },
  scrollContainer: { flexGrow: 1 },
  container: { flex: 1, padding: 20, paddingBottom: 40 },
  progressHeader: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 20, marginBottom: 20, alignItems: 'center', flexDirection: 'row', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  progressText: { color: '#333333', fontWeight: 'normal', fontSize: 14 },
  stepTitle: { fontSize: 18, fontWeight: 'bold', color: '#0D276B', marginLeft: 15 },
  buttonContainer: { flexDirection: 'row', marginTop: 30 },
  nextButton: { flex: 1, backgroundColor: '#7ED321', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  nextButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  prevButton: { flex: 1, backgroundColor: '#EAEAEA', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginRight: 10 },
  prevButtonText: { color: '#0D276B', fontSize: 18, fontWeight: 'bold' },
  disabledButton: { backgroundColor: '#A8D977', opacity: 0.8 },
});