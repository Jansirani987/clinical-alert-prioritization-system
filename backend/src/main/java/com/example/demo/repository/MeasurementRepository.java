
package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Measurement;

public interface MeasurementRepository extends JpaRepository<Measurement, Integer> {

}
