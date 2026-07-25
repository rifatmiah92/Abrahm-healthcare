import React from 'react';
import { Hero } from '../components/Hero';
import { About } from '../components/About';
import { Services } from '../components/Services';
import { Doctors } from '../components/Doctors';
import { Reports } from '../components/Reports';
import { Contact } from '../components/Contact';

export const HomePage: React.FC = () => {
  return (
    <>
      <Hero />
      <About />
      <Services />
      <Doctors />
      <Reports />
      <Contact />
    </>
  );
};
