import apiClient from '@/app/api/client';
import { RootState } from '@/store';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { MarkedDates } from 'react-native-calendars/src/types';
import { useSelector } from 'react-redux';


interface TravelDatesStepProps {
  onValidationChange: (isValid: boolean) => void;
}

interface ScreenText {
  [key: string]: string;
}


export default function TravelDatesStep({ onValidationChange }: TravelDatesStepProps) {

  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [markedDates, setMarkedDates] = useState<MarkedDates>({});


  const [screenText, setScreenText] = useState<ScreenText>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { langCode } = useSelector((state: RootState) => state.app);


  useEffect(() => {
    if (!langCode) return;
    const fetchScreenText = async () => {
      setIsLoading(true);
      setError(null);
      const screenName = 'Screen 1';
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
        setScreenText({});
      } finally {
        setIsLoading(false);
      }
    };
    fetchScreenText();
  }, [langCode]);


  const handleDayPress = (day: DateData) => {
    const { dateString } = day;
    if (!startDate || (startDate && endDate)) {
      setStartDate(dateString);
      setEndDate(null);
    } else if (startDate && !endDate) {
      if (new Date(dateString) > new Date(startDate)) {
        setEndDate(dateString);
      } else {
        setStartDate(dateString);
        setEndDate(null);
      }
    }
  };


  useEffect(() => {
    const newMarkedDates: MarkedDates = {};
    if (startDate) {
      newMarkedDates[startDate] = { startingDay: true, color: '#7ED321', textColor: 'white' };
      if (endDate) {
        let currentDate = new Date(startDate);
        const lastDate = new Date(endDate);
        while (currentDate < lastDate) {
          currentDate.setDate(currentDate.getDate() + 1);
          const dateString = currentDate.toISOString().split('T')[0];
          if (dateString !== endDate) {
            newMarkedDates[dateString] = { color: '#D4F0C4', textColor: '#0D276B' };
          }
        }
        newMarkedDates[endDate] = { endingDay: true, color: '#7ED321', textColor: 'white' };
      }
    }
    setMarkedDates(newMarkedDates);

    if (onValidationChange) {
      const isValid = !!startDate && !!endDate;
      onValidationChange(isValid);
    }

  }, [startDate, endDate, onValidationChange]);


  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#0D276B" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.title}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {screenText['Ref 2'] || 'Select your travel dates to the U.S.'}
      </Text>
      <View style={styles.calendarWrapper}>
        <Calendar
          markingType={'period'}
          markedDates={markedDates}
          onDayPress={handleDayPress}
          firstDay={1}
          theme={{
            backgroundColor: '#FFFFFF',
            calendarBackground: '#FFFFFF',
            textSectionTitleColor: '#b6c1cd',
            todayTextColor: '#7ED321',
            dayTextColor: '#0D276B',
            textDisabledColor: '#d9e1e8',
            arrowColor: '#0D276B',
            monthTextColor: '#0D276B',
            textDayFontWeight: '300',
            textMonthFontWeight: 'bold',
            textDayHeaderFontWeight: '500',
            textDayFontSize: 16,
            textMonthFontSize: 18,
            textDayHeaderFontSize: 14,
          }}
        />
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    width: '100%',
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
    color: '#34495E',
  },
  calendarWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  }
});