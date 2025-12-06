import React, { useEffect, useState } from 'react';
import Link from 'next/link';

import axios from 'axios';
import { useAuth } from '@/hooks/useAuth';

export default function Footer() {
  const [partner, setPartner] = useState([]);
  useEffect(() => {
    // getPartner();
  }, []);
  const { logout } = useAuth();
  const getPartner = async () => {
    //mock.restore();
    const partner = await axios.get(`${process.env.API_URL}/partner`);
    if (partner) {
      setPartner(partner.data.data);
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <footer>
      <div className="footer_wrapper position-relative">
        <div className="container">
          <div className="row justify-content-between">
            <div className="col-lg-2 col-md-4 col-sm-6 mb-6">
              <h3 className="footer-title">Links</h3>
              <ul className="footer-nav-link style-none">
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link
                    href="https://login.simplr.de/#/start"
                    target="_blank"
                    rel="noopener noreferrer">
                    Anmelden
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://www.maklerinfo.biz/simplr/register/2815DC/"
                    target="_blank"
                    rel="noopener noreferrer">
                    Registrieren
                  </Link>
                </li>
                <li>
                  <Link href="/uberuns">Über uns</Link>
                </li>

                <li>
                  <Link href="/kontakt">Kontakt</Link>
                </li>
                <li>
                  <Link href="/bausparen">Bausparen</Link>
                </li>
                <li>
                  <Link href="/partner/martin-petter/bewertungen">bewertungen</Link>
                </li>
                <li>
                  <Link href="#" onClick={handleLogout}>
                    Logout
                  </Link>
                </li>
              </ul>
            </div>
            <div className="col-lg-2 col-md-4 col-sm-6 mb-6">
              <h3 className="footer-title ">Support</h3>
              <ul className="footer-nav-link style-none">
                <li>
                  <Link href="/lexikon">Lexikon</Link>
                </li>
                <li>
                  <Link href="/routes">Routes</Link>
                </li>
                {partner.map((item, index) => {
                  return (
                    <li key={item._id}>
                      <Link href={`/partner/${item.slug}`}>{item.name}</Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="col-lg-2 col-md-4 col-sm-6 mb-6">
              <h3 className="footer-title ">Products</h3>
              <ul className="footer-nav-link style-none">
                <li>
                  <Link href="https://www.easy34.de/" target="_blank" rel="noopener noreferrer">
                    Easy34
                  </Link>
                </li>
                <li>
                  <Link href="https://www.baufibu.com/" target="_blank" rel="noopener noreferrer">
                    BaufiBu
                  </Link>
                </li>
                <li>
                  <Link href="/">Gewerbefinanzierung</Link>
                </li>
                <li>
                  <Link href="/">Wohngebäudedeckung</Link>
                </li>
                <li>
                  <Link href="/">Vermögensschadenhaftpflicht</Link>
                </li>
                <li>
                  <Link href="/">Rechtsschutzversicherung</Link>
                </li>
              </ul>
            </div>
            <div className="col-md-3 col-sm-6">
              <h3 className="footer-title ">Sprich uns an</h3>
              <p className="fs-17">
                Ulmenstraße 32 <br />
                63165 Mülheim am Main
              </p>
              <Link href="mailto:martin.petter@kredithaus24.com" className="email">
                martin.petter@kredithaus24.com
              </Link>
              <br />
              <Link href="tel:+4917660900327" className="mobile">
                +49 176 60900327
              </Link>
              <ul className="d-flex social-icon">
                <li>
                  <Link href="#" target="_blank" rel="noopener noreferrer">
                    <i className="bi bi-facebook"></i>
                  </Link>
                </li>
                <li>
                  <Link href="#" target="_blank" rel="noopener noreferrer">
                    <i className="bi bi-twitter"></i>
                  </Link>
                </li>
                <li>
                  <Link href="#" target="_blank" rel="noopener noreferrer">
                    <i className="bi bi-linkedin"></i>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="bottom-footer lg-pb-20 position-relative">
        <div className="container">
          <div className="row">
            <div className="col-lg-5 mt-15">
              <ul className="d-flex justify-content-center justify-content-lg-start footer-nav style-none">
                <li>
                  <Link href="/datenschutz">Datenschutz</Link>
                </li>
                <li>
                  <Link href="/impressum">Impressum</Link>
                </li>
                <li>
                  <Link href="/kontakt">Kontakt</Link>
                </li>
              </ul>
            </div>
            <div className="col-lg-7 mt-15">
              <p className="copyright text-center m0">
                Copyright © 2023 Kredithaus24 GmbH. Alle Rechte vorbehalten.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
