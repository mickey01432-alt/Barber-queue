'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  MapPin, Search, Star, Clock, Users,
  SlidersHorizontal, ChevronRight, Scissors, Zap, Navigation
} from 'lucide-react';
import { fetchApprovedShops } from '@/lib/data-service';
import { formatDistance, getGreeting, cn } from '@/lib/utils';
import { ShopWithDistance } from '@/types';

type SortOption = 'distance' | 'rating' | 'wait' | 'price';

export default function CustomerHomePage() {
  const [shops, setShops] = useState<ShopWithDistance[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('distance');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let active = true;
    fetchApprovedShops()
      .then(data => {
        if (active) setShops(data);
      })
      .catch(err => console.error('Failed to load shops', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredShops = useMemo(() => {
    let list = [...shops];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      switch (sortBy) {
        case 'distance': return a.distance_km - b.distance_km;
        case 'rating': return b.rating - a.rating;
        case 'wait': return a.current_wait_minutes - b.current_wait_minutes;
        case 'price': return 0;
        default: return 0;
      }
    });

    return list;
  }, [shops, searchQuery, sortBy]);

  return (
    <div className="customer-home">
      {/* Greeting + Search */}
      <section className="home-hero">
        <div className="home-hero-bg"></div>
        <div className="home-hero-content">
          <p className="home-greeting">{getGreeting()} 👋</p>
          <h1 className="home-title">Find Your Perfect <span className="text-gradient">Barber</span></h1>

          <div className="home-search">
            <div className="input-with-icon" style={{ flex: 1 }}>
              <Search size={20} className="input-icon" />
              <input
                type="text"
                className="input"
                placeholder="Search shops, areas..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
              />
            </div>
            <button
              className={cn('btn btn-icon', showFilters ? 'btn-primary' : 'btn-outline')}
              onClick={() => setShowFilters(!showFilters)}
              style={{ height: 46 }}
            >
              <SlidersHorizontal size={20} />
            </button>
          </div>

          {/* Sort Options */}
          <div className="sort-chips">
            {([
              { value: 'distance', label: '📍 Nearest', icon: MapPin },
              { value: 'rating', label: '⭐ Top Rated', icon: Star },
              { value: 'wait', label: '⚡ Shortest Wait', icon: Clock },
            ] as const).map(option => (
              <button
                key={option.value}
                className={cn('sort-chip', sortBy === option.value && 'active')}
                onClick={() => setSortBy(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="home-section">
        <div className="home-container">
          <div className="quick-actions stagger-children">
            <Link href="/customer/bookings" className="quick-action card card-interactive">
              <div className="quick-action-icon" style={{ background: 'rgba(109, 8, 8, 0.22)' }}>
                <Scissors size={22} color="var(--primary-light)" />
              </div>
              <span className="quick-action-label">Rebook Last</span>
            </Link>
            <Link href="/customer/home" className="quick-action card card-interactive">
              <div className="quick-action-icon" style={{ background: 'rgba(117, 125, 111, 0.2)' }}>
                <Zap size={22} color="var(--secondary-light)" />
              </div>
              <span className="quick-action-label">Quick Queue</span>
            </Link>
            <Link href="/customer/bookings" className="quick-action card card-interactive">
              <div className="quick-action-icon" style={{ background: 'rgba(253, 203, 110, 0.15)' }}>
                <Clock size={22} color="var(--warning)" />
              </div>
              <span className="quick-action-label">My Bookings</span>
            </Link>
            <Link href="/customer/home" className="quick-action card card-interactive">
              <div className="quick-action-icon" style={{ background: 'rgba(0, 184, 148, 0.15)' }}>
                <Navigation size={22} color="var(--success)" />
              </div>
              <span className="quick-action-label">Near Me</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Shop Listings */}
      <section className="home-section">
        <div className="home-container">
          <div className="section-heading">
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>
              Nearby Barber Shops
            </h2>
            <span className="badge badge-info">{loading ? 'Loading…' : `${filteredShops.length} found`}</span>
          </div>

          {loading ? (
            <div className="text-center" style={{ padding: 'var(--space-10)' }}>
              <div className="spinner spinner-lg" style={{ margin: '0 auto' }}></div>
            </div>
          ) : filteredShops.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Scissors size={32} /></div>
              <h3 className="empty-state-title">No Shops Found</h3>
              <p className="empty-state-description">Try a different search term or check back soon.</p>
            </div>
          ) : (
          <div className="shops-grid stagger-children">
            {filteredShops.map(shop => (
              <Link key={shop.id} href={`/customer/shop/${shop.slug}`} className="shop-card card card-interactive">
                {/* Shop Image Placeholder */}
                <div className="shop-card-image-wrap">
                  <div className="shop-card-image-placeholder">
                    <Scissors size={32} />
                  </div>
                  <div className="shop-card-badges">
                    <span className="badge badge-live">
                      <span className="status-dot status-dot-online status-dot-pulse" style={{ width: 6, height: 6 }}></span>
                      Open
                    </span>
                    {shop.distance_km <= 1 && (
                      <span className="badge badge-success">Nearby</span>
                    )}
                  </div>
                </div>

                <div className="shop-card-body">
                  <h3 className="shop-card-name">{shop.name}</h3>
                  <p className="shop-card-address">
                    <MapPin size={14} />
                    {shop.address}
                  </p>

                  <div className="shop-card-meta">
                    <div className="shop-meta-item">
                      <Star size={14} className="star star-filled" />
                      <span style={{ fontWeight: 600 }}>{shop.rating}</span>
                      <span style={{ color: 'var(--text-muted)' }}>({shop.total_ratings})</span>
                    </div>
                    <div className="shop-meta-item shop-card-distance">
                      <MapPin size={14} />
                      {formatDistance(shop.distance_km)}
                    </div>
                  </div>

                  <div className="shop-card-footer">
                    <div className="shop-wait-info">
                      <Clock size={14} />
                      <span>~{shop.current_wait_minutes} min wait</span>
                    </div>
                    <div className="shop-queue-info">
                      <Users size={14} />
                      <span>{shop.queue_length} in queue</span>
                    </div>
                    <div className="shop-barber-info">
                      <Scissors size={14} />
                      <span>{shop.active_barbers} barbers</span>
                    </div>
                  </div>

                  <div className="shop-card-cta">
                    <span>View Shop</span>
                    <ChevronRight size={16} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
          )}
        </div>
      </section>

      <style jsx>{`
        .customer-home {
          min-height: 100vh;
        }

        .home-hero {
          position: relative;
          padding: var(--space-8) var(--space-6) var(--space-12);
          background: var(--bg-surface);
          overflow: hidden;
        }

        .home-hero-bg {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 20% 50%, rgba(109, 8, 8, 0.25), transparent 60%),
                      radial-gradient(circle at 80% 20%, rgba(117, 125, 111, 0.15), transparent 50%);
        }

        .home-hero-content {
          position: relative;
          max-width: var(--max-width);
          margin: 0 auto;
        }

        .home-greeting {
          font-size: var(--text-lg);
          color: var(--text-secondary);
          margin-bottom: var(--space-2);
        }

        .home-title {
          font-size: var(--text-3xl);
          font-weight: 800;
          margin-bottom: var(--space-6);
          letter-spacing: -0.03em;
        }

        .home-search {
          display: flex;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
        }

        .sort-chips {
          display: flex;
          gap: var(--space-2);
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          padding-bottom: var(--space-2);
        }

        .sort-chip {
          display: inline-flex;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-2) var(--space-4);
          background: var(--bg-elevated);
          border: 1px solid var(--border);
          border-radius: var(--radius-full);
          font-family: var(--font-sans);
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--text-secondary);
          cursor: pointer;
          white-space: nowrap;
          transition: all var(--transition-fast);
        }

        .sort-chip:hover {
          border-color: var(--primary);
          color: var(--text-primary);
        }

        .sort-chip.active {
          background: var(--primary);
          border-color: var(--primary);
          color: white;
        }

        .home-section {
          padding: var(--space-6) 0;
        }

        .home-container {
          max-width: var(--max-width);
          margin: 0 auto;
          padding: 0 var(--space-6);
        }

        /* Quick Actions */
        .quick-actions {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-3);
        }

        .quick-action {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-5) var(--space-3);
          text-align: center;
          text-decoration: none;
        }

        .quick-action-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .quick-action-label {
          font-size: var(--text-xs);
          font-weight: 600;
          color: var(--text-secondary);
        }

        /* Section Heading */
        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-6);
        }

        /* Shops Grid */
        .shops-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: var(--space-6);
        }

        .shop-card {
          padding: 0;
          overflow: hidden;
          text-decoration: none;
        }

        .shop-card-image-wrap {
          position: relative;
          height: 160px;
          overflow: hidden;
        }

        .shop-card-image-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, var(--bg-elevated), var(--bg-surface));
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
        }

        .shop-card-badges {
          position: absolute;
          top: var(--space-3);
          left: var(--space-3);
          display: flex;
          gap: var(--space-2);
        }

        .shop-card-body {
          padding: var(--space-5);
        }

        .shop-card-name {
          font-size: var(--text-lg);
          font-weight: 700;
          margin-bottom: var(--space-2);
          color: var(--text-primary);
        }

        .shop-card-address {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          font-size: var(--text-sm);
          color: var(--text-muted);
          margin-bottom: var(--space-3);
        }

        .shop-card-meta {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          margin-bottom: var(--space-4);
        }

        .shop-meta-item {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .shop-card-footer {
          display: flex;
          gap: var(--space-4);
          padding-top: var(--space-3);
          border-top: 1px solid var(--border-light);
          margin-bottom: var(--space-4);
        }

        .shop-wait-info,
        .shop-queue-info,
        .shop-barber-info {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          font-size: var(--text-xs);
          color: var(--text-muted);
        }

        .shop-wait-info {
          color: var(--warning);
          font-weight: 600;
        }

        .shop-card-cta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--primary-light);
        }

        @media (max-width: 768px) {
          .home-title { font-size: var(--text-2xl); }
          .quick-actions { grid-template-columns: repeat(4, 1fr); gap: var(--space-2); }
          .quick-action { padding: var(--space-3) var(--space-2); }
          .quick-action-icon { width: 40px; height: 40px; }
          .shops-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
