import Link from "next/link";
import React, { useEffect, useState,useRef } from "react";
import Button from "react-bootstrap/Button";
import { Collapse, Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import Logo from "@/images/logo.svg"

import Image from "next/image";
import { usePathname } from 'next/navigation';
export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef(null);

  useEffect(() => {

    if(toggleRef.current && open){
      toggleRef.current.click()
    }
  }, [pathname]);
  let domNode = React.useRef(null);
  React.useEffect(() => {
    const func = (e) => {
      if (!domNode.current?.contains(e.target)) {
        if(toggleRef.current && open){
          toggleRef.current.click()
        }
      }
    };

    document.addEventListener("mousedown", func);

    return () => {
      document.removeEventListener("mousedown", func);
    };
  });
  return (
    <>
      <header className="header main-header py-1" role="banner">
        <div className="container">
          <div className="d-flex align-items-center justify-content-between">
            <div className="logo order-lg-0">
              <Link href="/">
                <div style={{ position: "relative" }} className="main_logo">
                  <Image
                    src={Logo}
                    alt="Logo"
                    width={300}
                    height={70}
                    className="header_logo"
                  />
                </div>
              </Link>
            </div>
            <Navbar collapseOnSelect expand="lg" className="navbar-nav" ref={domNode}>
              <Container>
                <Navbar.Toggle
                ref={toggleRef}
                  aria-controls="responsive-navbar-nav"
                  aria-expanded={open}
                  onClick={() => setOpen((prevState) => !prevState)}
                  data-toggle="collapse" data-target="#navbarSupportedContent" 
                  aria-label="Toggle navigation"
                >
                  <span></span>
                </Navbar.Toggle>
                <Navbar.Collapse id="responsive-navbar-nav">
                  <Nav as="ul">
                    <Nav.Item as="li">
                      <Link href="/" className="nav-link d-none sidebar-logo">
                      <Image
                    src="/assets/images/logo2.png"
                    alt="Logo"
                    width={300}
                    height={50}
                    className="header_logo"
                  />
                      </Link>
                    </Nav.Item>
                    <Nav.Item as="li">
                      <Link href="/" className="nav-link">
                        Home
                      </Link>
                    </Nav.Item>
                    <NavDropdown
                      title="Versicherungen"
                      id="collasible-nav-dropdown"
                      menuRole="menu"
                      renderMenuOnMount
                      as="li"
                    >
                      <ul className="p-0 m-0">
                        <NavDropdown.Item as="li">
                          <Link
                            href="https://login.simplr.de/#/start"
                            className="nav-link m-0"
                            target="_blank"
                          >
                            Anmelden
                          </Link>
                        </NavDropdown.Item>
                        <NavDropdown.Item as="li">
                          <Link
                            href="https://www.maklerinfo.biz/simplr/register/2815DC/"
                            className="nav-link m-0"
                            target="_blank"
                          >
                            Registrieren
                          </Link>
                        </NavDropdown.Item>
                      </ul>
                    </NavDropdown>

                    <NavDropdown
                      title="Baufinanzierung"
                      id="collasible-nav-dropdown"
                      menuRole="menu"
                      renderMenuOnMount
                      as="li"
                    >
                      <ul className="p-0 m-0">
                        <NavDropdown.Item as="li">
                          <Link
                            href="/baufinanzierung"
                            className="nav-link m-0"
                          >
                            Baufinanzierung
                          </Link>
                        </NavDropdown.Item>
                        <NavDropdown.Item as="li">
                          <Link
                            href="/hauskauf"
                            className="nav-link m-0"
                          >
                            Hauskauf
                          </Link>
                        </NavDropdown.Item>
                        <NavDropdown.Item as="li">
                          <Link
                            href="/neubau"
                            className="nav-link m-0"
                          >
                            Neubau
                          </Link>
                        </NavDropdown.Item>
                        <NavDropdown.Item as="li">
                          <Link
                            href="/umschuldung"
                            className="nav-link m-0"
                          >
                            Umschuldung
                          </Link>
                        </NavDropdown.Item>

                        <NavDropdown.Item as="li">
                          <Link
                            href="/finanzierungszertifikat"
                            className="nav-link m-0"
                          >
                            finanzierungszertifikat
                          </Link>
                        </NavDropdown.Item>

                        <NavDropdown.Item as="li">
                          <Link href="/ratenkredit" className="nav-link m-0">
                            Ratenkredit
                          </Link>
                        </NavDropdown.Item>

                        <NavDropdown.Item as="li">
                          <Link href="/zinscheck" className="nav-link m-0">
                            Zinscheck
                          </Link>
                        </NavDropdown.Item>
                      </ul>
                    </NavDropdown>
                    <NavDropdown
                      title="Karriere"
                      id="collasible-nav-dropdown"
                      menuRole="menu"
                      renderMenuOnMount
                      as="li"
                    >
                      <ul className="p-0 m-0">
                        <NavDropdown.Item as="li">
                          <Link
                            href="/uberuns"
                            className="nav-link m-0"
                            
                          >
                           Über uns
                          </Link>
                        </NavDropdown.Item>
                        <NavDropdown.Item as="li">
                          <Link
                            href="/karriere"
                            className="nav-link m-0"
                            
                          >
                            Karriere
                          </Link>
                        </NavDropdown.Item>
                      </ul>
                    </NavDropdown>
                    <NavDropdown
                      title="Bausparen"
                      id="collasible-nav-dropdown"
                      menuRole="menu"
                      renderMenuOnMount
                      as="li"
                    >
                      <ul className="p-0 m-0">
                        <NavDropdown.Item as="li">
                          <Link
                            href="/bausparen"
                            className="nav-link m-0"
                            
                          >Bausparen
                          </Link>
                        </NavDropdown.Item>
                        <NavDropdown.Item as="li">
                          <Link
                            href="/staatliche-foerderungen-bausparen"
                            className="nav-link m-0"
                            
                          >
                            Förderung für Bausparverträge
                          </Link>
                        </NavDropdown.Item>
                      </ul>
                    </NavDropdown>
                    
                   
                    <Nav.Item as="li">
                      <Link href="/kontakt" className="nav-link">
                        Kontakt
                      </Link>
                    </Nav.Item>
                  </Nav>
                </Navbar.Collapse>
              </Container>
            </Navbar>
          </div>
        </div>
      </header>
    </>
  );
}
