'use client'

import { useState, useEffect } from 'react'
import styles from './Services.module.css';

export default function Services({ initialServices = [] }) {
  const [services, setServices] = useState(initialServices);

  useEffect(() => {
    fetch('/api/services', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => { if (d.success) setServices(d.data) })
      .catch(() => {})
  }, []);

  return (
    <div className={styles.services}>
      <div className={styles.container}>
        <span className={styles.overline}>What We Offer</span>
        <h2 className={styles.title}>Our Services</h2>
        <p className={styles.subtitle}>
          Comprehensive programs designed to prepare you for success in Gurkha army selection and beyond.
        </p>

        <div className={styles.grid}>
          {services.map((svc) => (
            <article key={svc.id} className={styles.card}>
              <h3 className={styles.cardTitle}>{svc.title}</h3>
              <p className={styles.cardDesc}>{svc.description}</p>
              <ul className={styles.features} aria-label={`${svc.title} features`}>
                {(svc.features || []).map((feat) => (
                  <li key={feat} className={styles.featureItem}>
                    <span className={styles.featureMark} aria-hidden="true">▸</span>
                    {feat}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
