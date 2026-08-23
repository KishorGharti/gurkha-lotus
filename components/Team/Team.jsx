'use client'

import { useState, useEffect } from 'react'
import styles from './Team.module.css'

const facebookIcon = '/facebook.svg';

export default function Team({ initialTeam = [] }) {
  const [team, setTeam] = useState(initialTeam);

  useEffect(() => {
    fetch('/api/team', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => { if (d.success) setTeam(d.data) })
      .catch(() => {})
  }, []);

  return (
    <div className={styles.team}>
      <div className={styles.container}>
        <span className={styles.overline}>The People Behind Our Success</span>
        <h2 className={styles.title}>Our Team</h2>
        <p className={styles.subtitle}>
          Experienced military professionals and educators dedicated to your success in Gurkha selection.
        </p>

        <div className={styles.grid}>
          {team.map((member) => (
            <article key={member.id} className={styles.card}>
              <div className={styles.avatarWrap}>
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl} alt={member.name} className={styles.avatarImg}
                    style={{
                      objectPosition: `${member.cropX ?? 50}% ${member.cropY ?? 50}%`,
                      transform: `scale(${member.zoom ?? 1})`,
                      transformOrigin: `${member.cropX ?? 50}% ${member.cropY ?? 50}%`,
                    }}
                  />
                ) : (
                  <span className={styles.initials}>{member.initials}</span>
                )}
              </div>
              <div className={styles.info}>
                <h3 className={styles.name}>{member.name}</h3>
                <span className={styles.role}>{member.role}</span>
                <div className={styles.contacts}>
                  {member.phone && (
                    <a href={`tel:${member.phone}`} className={styles.contactLink}>
                      <span aria-hidden="true">📞</span> {member.phone}
                    </a>
                  )}
                  {member.facebook && (
                    <a href={member.facebook} className={styles.contactLink} target="_blank" rel="noopener noreferrer">
                      <img src={facebookIcon} alt="" className={styles.facebookIcon} /> Facebook
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
