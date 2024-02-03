import React, { Suspense, useEffect, useState } from 'react';
import { Nunito, Akshar } from 'next/font/google';
import Header from '../includes/Header';
import Footer from '../includes/Footer';
import ScrollTop from '../components/ScrollTop';
import { Audio } from 'react-loader-spinner';
import Router from 'next/router';
import Loading from '../layouts/Loading';

const PriFont = Nunito({
  weight: ['variable'],
  subsets: ['latin'],
  fallback: ['system-ui', 'sans-sarif'],
  variable: '--app-font'
});

const SecFont = Akshar({
  weight: ['variable'],
  subsets: ['latin'],
  fallback: ['system-ui', 'sans-sarif'],
  variable: '--app-sec-font'
});

export default function Layout({ children }) {
  const [loading, setLoading] = useState(false);

  // useEffect(() => {
  //   Router.events.on("routeChangeStart", () => setLoading(true));

  //   Router.events.on("routeChangeComplete", () =>
  //     setTimeout(() => {
  //       setLoading(false);
  //     }, 500)
  //   );

  //   Router.events.on("routeChangeError", () => setLoading(false));
  //   return () => {
  //     Router.events.off("routeChangeStart", () => setLoading(true));
  //     Router.events.off("routeChangeComplete", () => setLoading(false));
  //     Router.events.off("routeChangeError", () => setLoading(false));
  //   };
  // }, []);

  return (
    <div className={`page-wrapper  ${PriFont.className} ${PriFont.variable} ${SecFont.variable}`}>
      {loading ? (
        <Loading />
      ) : (
        <>
          <Header />
          <main className="main-wrapper" id="main-content">
            {children}
          </main>
          <Footer />
        </>
      )}

      <ScrollTop />
    </div>
  );
}
